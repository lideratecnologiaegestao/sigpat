import "server-only";
import { client } from "@/db";
import { Agrupador, CANAL_DO_PAINEL, lerAviso } from "./painel-avisos";

/**
 * A escuta do painel ao vivo: **uma** conexão `LISTEN` por processo, aberta na
 * primeira tela que se inscreve, repassando a cada inscrito as tabelas que
 * mudaram na organização dele (agrupadas em 2 s).
 *
 * Fica em `globalThis` para sobreviver ao recarregamento do desenvolvimento sem
 * abrir uma escuta nova a cada edição.
 */

type Ouvinte = (tabelas: Set<string>) => void;
type Central = {
  ouvintes: Map<number, Set<Ouvinte>>;
  agrupador: Agrupador;
  escuta?: Promise<unknown>;
};

const g = globalThis as unknown as { __sigpat_painel_ao_vivo?: Central };

function central(): Central {
  if (!g.__sigpat_painel_ao_vivo) {
    const ouvintes = new Map<number, Set<Ouvinte>>();
    g.__sigpat_painel_ao_vivo = {
      ouvintes,
      agrupador: new Agrupador((org, tabelas) => {
        for (const ouvir of ouvintes.get(org) ?? []) {
          try { ouvir(tabelas); } catch { /* um ouvinte com problema não derruba os outros */ }
        }
      }),
    };
  }
  return g.__sigpat_painel_ao_vivo;
}

/** Abre a escuta, se ainda não estiver aberta. O postgres.js reconecta sozinho se a conexão cair. */
function escutar(c: Central) {
  if (c.escuta) return c.escuta;
  c.escuta = client.listen(CANAL_DO_PAINEL, (payload) => {
    const aviso = lerAviso(payload);
    if (aviso && c.ouvintes.has(aviso.org)) c.agrupador.avisar(aviso.org, aviso.tabela);
  }).catch((e) => {
    // Sem escuta o painel não quebra: o navegador volta a consultar a cada 60 s.
    console.error("[painel ao vivo] LISTEN falhou:", (e as Error).message);
    c.escuta = undefined;
    throw e;
  });
  return c.escuta;
}

/**
 * Inscreve um ouvinte nos avisos da organização. Devolve a função que cancela
 * a inscrição; a promessa `pronta` resolve quando a escuta está aberta.
 */
export function assinarMudancas(org: number, ouvir: Ouvinte): { sair: () => void; pronta: Promise<unknown> } {
  const c = central();
  let lista = c.ouvintes.get(org);
  if (!lista) c.ouvintes.set(org, (lista = new Set()));
  lista.add(ouvir);
  return {
    pronta: escutar(c),
    sair: () => {
      const atual = c.ouvintes.get(org);
      atual?.delete(ouvir);
      if (atual && !atual.size) c.ouvintes.delete(org);
    },
  };
}
