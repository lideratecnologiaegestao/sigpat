-- ============================================================
-- SIGPAT — Auditoria imutável + Soft-delete guard (PostgreSQL)
-- "Nada é apagado; tudo é auditado."
-- ============================================================

-- 1) Função genérica de auditoria: grava o retrato da linha na FILA
--    (audit_outbox), na mesma transação da alteração. O envio leva a fila ao
--    banco de auditoria separado (docs/20). O id e a hora vêm dos padrões da
--    fila: a sequência da trilha antiga e now().
--
--    Os argumentos do gatilho (TG_ARGV) são as colunas de CREDENCIAL da tabela
--    — hash de senha, semente do 2FA, hash de token, segredo de webhook. Na
--    trilha elas aparecem como "[sigiloso]" (ou nulas, se eram nulas): a
--    mudança fica registrada em `changed_fields`, o valor não (SEC-40, 16/12/2026).
--    A trilha é imutável e fica em outro banco; uma credencial copiada para lá
--    não teria como ser retirada depois.
CREATE OR REPLACE FUNCTION fn_audit_log_change() RETURNS trigger AS $$
DECLARE
  v_new jsonb := CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) ELSE NULL END;
  v_old jsonb := CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) ELSE NULL END;
  v_action audit_action;
  v_org bigint;
  v_rec bigint;
  v_changed text[];
  v_col text;
BEGIN
  v_org := NULLIF(COALESCE(v_new, v_old) ->> 'organization_id', '')::bigint;
  v_rec := NULLIF(COALESCE(v_new, v_old) ->> 'id', '')::bigint;

  IF TG_OP = 'INSERT' THEN
    v_action := 'INSERT';
  ELSIF TG_OP = 'DELETE' THEN
    v_action := 'DELETE';
  ELSIF (v_new ? 'deleted_at') AND (v_new ->> 'deleted_at') IS NOT NULL AND (v_old ->> 'deleted_at') IS NULL THEN
    v_action := 'SOFT_DELETE';
  ELSIF (v_new ? 'deleted_at') AND (v_new ->> 'deleted_at') IS NULL AND (v_old ->> 'deleted_at') IS NOT NULL THEN
    v_action := 'RESTORE';
  ELSE
    v_action := 'UPDATE';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    SELECT array_agg(key ORDER BY key) INTO v_changed
    FROM jsonb_each(v_new) AS n(key, value)
    WHERE n.value IS DISTINCT FROM (v_old -> n.key);
  END IF;

  -- mascara DEPOIS de comparar: a troca de senha continua aparecendo como mudança
  IF TG_NARGS > 0 THEN
    FOREACH v_col IN ARRAY TG_ARGV LOOP
      IF v_new IS NOT NULL AND jsonb_typeof(v_new -> v_col) IS NOT NULL AND jsonb_typeof(v_new -> v_col) <> 'null' THEN
        v_new := jsonb_set(v_new, ARRAY[v_col], '"[sigiloso]"'::jsonb);
      END IF;
      IF v_old IS NOT NULL AND jsonb_typeof(v_old -> v_col) IS NOT NULL AND jsonb_typeof(v_old -> v_col) <> 'null' THEN
        v_old := jsonb_set(v_old, ARRAY[v_col], '"[sigiloso]"'::jsonb);
      END IF;
    END LOOP;
  END IF;

  INSERT INTO audit_outbox(organization_id, table_name, record_id, action,
    old_data, new_data, changed_fields, actor_id, actor_ip, actor_user_agent, request_id)
  VALUES (
    v_org, TG_TABLE_NAME, v_rec, v_action, v_old, v_new, v_changed,
    NULLIF(current_setting('app.current_user_id', true), '')::bigint,
    NULLIF(current_setting('app.client_ip', true), ''),
    NULLIF(current_setting('app.user_agent', true), ''),
    NULLIF(current_setting('app.request_id', true), '')
  );

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- 2) Rede de segurança: bloqueia DELETE físico (salvo purga administrativa).
CREATE OR REPLACE FUNCTION fn_guard_no_hard_delete() RETURNS trigger AS $$
BEGIN
  IF COALESCE(current_setting('app.allow_purge', true), 'off') <> 'on' THEN
    RAISE EXCEPTION 'DELETE físico bloqueado em %: use desativação (soft-delete).', TG_TABLE_NAME
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- 3) Imutabilidade do journal: audit_log é append-only.
CREATE OR REPLACE FUNCTION fn_audit_immutable() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'audit_log é somente-inserção (append-only); % negado.', TG_OP
    USING ERRCODE = 'check_violation';
END;
$$ LANGUAGE plpgsql;

-- Desde a AUD-05 a audit_log pode não existir mais: a cópia para o banco de
-- auditoria a renomeia para audit_log_ate_AAAAMMDD, e os gatilhos vão junto com
-- ela. Os blocos abaixo só mexem na audit_log enquanto ela existir.
DO $$
BEGIN
  IF to_regclass('audit_log') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS trg_audit_immutable ON audit_log;
    CREATE TRIGGER trg_audit_immutable
      BEFORE UPDATE OR DELETE ON audit_log
      FOR EACH ROW EXECUTE FUNCTION fn_audit_immutable();
  END IF;
END $$;

-- 4) A trilha antiga deixou de receber (AUD-04, docs/20).
--    Até a AUD-03, um gatilho AFTER INSERT copiava cada linha da audit_log para
--    a fila. Agora a gravação vai direto para a fila, e este gatilho BEFORE
--    INSERT é só a rede de segurança: qualquer INSERT que ainda chegue à
--    audit_log (código antigo no meio de uma publicação, um script esquecido)
--    é desviado para a fila com o mesmo id e não fica na tabela antiga. Nada se
--    perde, e a trilha antiga para de crescer até a cópia da AUD-05
--    (`npm run db:auditoria:copiar-antiga`), que a renomeia.
DO $$
BEGIN
  IF to_regclass('audit_log') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS trg_audit_enfileirar ON audit_log;
  END IF;
END $$;
DROP FUNCTION IF EXISTS fn_audit_enfileirar();

CREATE OR REPLACE FUNCTION fn_audit_desviar_para_fila() RETURNS trigger AS $$
BEGIN
  INSERT INTO audit_outbox(id, organization_id, table_name, record_id, action,
    old_data, new_data, changed_fields, actor_id, actor_ip, actor_user_agent, request_id, occurred_at)
  VALUES (NEW.id, NEW.organization_id, NEW.table_name, NEW.record_id, NEW.action,
    NEW.old_data, NEW.new_data, NEW.changed_fields, NEW.actor_id, NEW.actor_ip,
    NEW.actor_user_agent, NEW.request_id, NEW.occurred_at);
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF to_regclass('audit_log') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS trg_audit_desviar ON audit_log;
    CREATE TRIGGER trg_audit_desviar
      BEFORE INSERT ON audit_log
      FOR EACH ROW EXECUTE FUNCTION fn_audit_desviar_para_fila();
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- Aviso aos painéis ao vivo (PERF-08, docs/21 §7.2).
--
-- Toda alteração auditada passa pela audit_outbox; o aviso sai dela. Leva só
-- "<organização>:<tabela>" — nenhum id, nenhum valor. O painel de quem recebe
-- o aviso busca os números de novo, com a permissão e o recorte dele.
--
-- O NOTIFY só é entregue quando a transação confirma, e o Postgres junta os
-- avisos repetidos da mesma transação: mil linhas de um lote viram um aviso.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_avisar_painel() RETURNS trigger AS $$
DECLARE
  r record;
BEGIN
  FOR r IN SELECT DISTINCT organization_id, table_name FROM novos WHERE organization_id IS NOT NULL LOOP
    PERFORM pg_notify('sigpat_mudanca', r.organization_id::text || ':' || r.table_name);
  END LOOP;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF to_regclass('audit_outbox') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS trg_avisar_painel ON audit_outbox;
    CREATE TRIGGER trg_avisar_painel
      AFTER INSERT ON audit_outbox
      REFERENCING NEW TABLE AS novos
      FOR EACH STATEMENT EXECUTE FUNCTION fn_avisar_painel();
  END IF;
END $$;
