import { createHash } from "node:crypto";

/**
 * Script que aplica o tema claro/escuro ANTES da pintura (evita o "flash").
 * Mora aqui para o layout e o middleware usarem o MESMO texto: a política de
 * conteúdo em modo relatório (V2-CSP-01) libera este script pelo hash dele,
 * sem precisar de nonce no layout raiz.
 */
export const TEMA_INICIAL = `(function(){try{var t=localStorage.getItem('sigpat-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

/** `'sha256-…'` do script, no formato da diretiva `script-src`. */
export const HASH_DO_TEMA = `'sha256-${createHash("sha256").update(TEMA_INICIAL, "utf8").digest("base64")}'`;
