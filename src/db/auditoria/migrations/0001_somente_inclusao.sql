-- A trilha de auditoria é somente inclusão (docs/20, seção 4.1).
--
-- O papel da aplicação já não tem UPDATE, DELETE nem TRUNCATE (só INSERT e
-- SELECT). Estes gatilhos fecham o que sobra: recusam a alteração mesmo para o
-- DONO do banco, que tem todos os privilégios. Uma migração que precise mesmo
-- mexer em linhas antigas desliga o gatilho de forma explícita, dentro dela:
--   ALTER TABLE audit_log DISABLE TRIGGER trg_audit_log_somente_inclusao; ... ENABLE ...
-- e isso fica no histórico do repositório.
--
-- Sem desvio por variável de sessão (como o app.allow_purge do banco
-- principal): qualquer chave que a aplicação possa ligar esvaziaria o bloqueio.
CREATE OR REPLACE FUNCTION fn_auditoria_somente_inclusao() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'A trilha de auditoria é somente inclusão: % recusado em %.', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'insufficient_privilege';
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER trg_audit_log_somente_inclusao
  BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION fn_auditoria_somente_inclusao();
--> statement-breakpoint
-- TRUNCATE não dispara gatilho de linha: precisa do gatilho por comando.
CREATE TRIGGER trg_audit_log_sem_truncate
  BEFORE TRUNCATE ON audit_log
  FOR EACH STATEMENT EXECUTE FUNCTION fn_auditoria_somente_inclusao();
