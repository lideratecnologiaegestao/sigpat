import { lookup } from "node:dns/promises";
import net from "node:net";

/**
 * Conferência de destino para requisições que o servidor faz por ordem do
 * usuário — hoje só os webhooks.
 *
 * Sem isso, quem consegue cadastrar um webhook consegue fazer o servidor bater
 * em qualquer endereço que ele alcance e ler o resultado pelo histórico de
 * entregas: o banco em `localhost`, o painel da impressora, o serviço de
 * metadados da nuvem em `169.254.169.254`. É o SSRF clássico, e o servidor é um
 * alvo melhor que o atacante justamente por estar dentro da rede.
 *
 * A conferência é feita **duas vezes**: ao cadastrar (dá erro claro na tela) e
 * de novo no disparo. A segunda não é redundante — o dono do domínio pode
 * apontá-lo para um endereço interno depois do cadastro (DNS rebinding).
 */

export type Veredito = { ok: true; enderecos: string[] } | { ok: false; motivo: string };

/** Endereços que nunca são destino legítimo de um webhook. */
function eInterno(ip: string): boolean {
  const v = net.isIP(ip);
  if (v === 4) {
    const [a, b] = ip.split(".").map(Number);
    if (a === 0) return true;                       // rede corrente
    if (a === 10) return true;                      // privada
    if (a === 127) return true;                     // loopback
    if (a === 169 && b === 254) return true;        // link-local e metadados da nuvem
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a === 192 && b === 0) return true;          // reservada (IETF)
    if (a >= 224) return true;                      // multicast e reservada
    return false;
  }
  if (v === 6) {
    const ipv6 = ip.toLowerCase();
    if (ipv6 === "::" || ipv6 === "::1") return true;
    // IPv4 mapeado: ::ffff:10.0.0.1 esconde um endereço privado
    const mapeado = ipv6.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapeado) return eInterno(mapeado[1]);
    if (/^f[cd]/.test(ipv6)) return true;           // unique-local fc00::/7
    if (/^fe[89ab]/.test(ipv6)) return true;        // link-local fe80::/10
    if (/^ff/.test(ipv6)) return true;              // multicast
    return false;
  }
  return true; // não é IP reconhecível
}

/**
 * Confere o endereço de um webhook.
 *
 * O bloqueio vale sempre, inclusive em desenvolvimento. Dispensá-lo quando
 * `NODE_ENV` não fosse `production` seria confiar numa variável que ninguém
 * lembra de trocar na hora de publicar — e o dia em que esquecessem seria
 * justamente o dia em que a brecha estaria aberta.
 *
 * Para apontar um webhook à própria máquina durante o desenvolvimento, ligue
 * `WEBHOOK_PERMITIR_REDE_INTERNA=1`. É explícito, e é o que se quer: a exceção
 * tem de ser pedida, não herdada.
 */
export async function conferirDestino(url: string): Promise<Veredito> {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return { ok: false, motivo: "Endereço inválido." };
  }

  if (u.protocol !== "https:" && u.protocol !== "http:") {
    return { ok: false, motivo: "Só endereços http:// ou https:// são aceitos." };
  }
  if (u.username || u.password) {
    return { ok: false, motivo: "Não use usuário e senha no endereço." };
  }

  const permissivo = process.env.WEBHOOK_PERMITIR_REDE_INTERNA === "1";

  let enderecos: string[];
  try {
    const achados = await lookup(u.hostname, { all: true });
    enderecos = achados.map((a) => a.address);
  } catch {
    return { ok: false, motivo: `Não foi possível resolver o endereço "${u.hostname}".` };
  }
  if (!enderecos.length) {
    return { ok: false, motivo: `O endereço "${u.hostname}" não resolve para nenhum IP.` };
  }

  // basta um endereço interno para recusar: o nome pode resolver para vários,
  // e aceitar o conjunto seria aceitar o pior deles
  const interno = enderecos.find(eInterno);
  if (interno && !permissivo) {
    return {
      ok: false,
      motivo: `O endereço aponta para a rede interna (${interno}). Webhooks só podem chamar serviços externos.`,
    };
  }

  return { ok: true, enderecos };
}

/** Versão que lança — para usar direto na gravação do formulário. */
export async function exigirDestinoExterno(url: string): Promise<void> {
  const v = await conferirDestino(url);
  if (!v.ok) throw new Error(v.motivo);
}

export const _internoParaTeste = eInterno;
