/**
 * Teto de conexões longas abertas ao mesmo tempo (SEC-46, CWE-770).
 *
 * O painel ao vivo (`/api/painel/eventos`) segura a conexão por até 15
 * minutos. Sem teto, uma pessoa — ou um script com a sessão dela — abria
 * centenas e prendia memória e escutas do banco do servidor. Com o teto, a
 * conexão a mais recebe 429 e o navegador cai sozinho para a consulta a cada
 * 60 s (`use-painel-ao-vivo.ts`): ninguém fica sem painel, só sem o "ao vivo".
 *
 * A contagem é da memória do processo — o SIGPAT roda um processo por
 * instalação. Sem `server-only` de propósito: o teste carrega este arquivo.
 */

export class TetoDeConexoes {
  private abertas = new Map<string, number>();

  constructor(private readonly limites: Record<string, number>) {}

  /**
   * Ocupa uma vaga em cada chave (`{ usuario: "42", ip: "1.2.3.4" }`).
   * Devolve a função que libera — idempotente — ou `null` se alguma chave
   * já estiver no teto (e aí nada é ocupado).
   */
  ocupar(chaves: Record<string, string>): (() => void) | null {
    const nomes = Object.entries(chaves).map(([tipo, valor]) => `${tipo}:${valor}`);
    for (const [tipo] of Object.entries(chaves)) {
      if (!(tipo in this.limites)) throw new Error(`Teto sem limite para "${tipo}".`);
    }
    const cheia = Object.entries(chaves).some(([tipo, valor]) =>
      (this.abertas.get(`${tipo}:${valor}`) ?? 0) >= this.limites[tipo]);
    if (cheia) return null;

    for (const n of nomes) this.abertas.set(n, (this.abertas.get(n) ?? 0) + 1);
    let liberada = false;
    return () => {
      if (liberada) return;
      liberada = true;
      for (const n of nomes) {
        const resto = (this.abertas.get(n) ?? 1) - 1;
        if (resto > 0) this.abertas.set(n, resto);
        else this.abertas.delete(n);
      }
    };
  }

  /** Quantas abertas numa chave — para o teste e para diagnóstico. */
  quantas(tipo: string, valor: string): number {
    return this.abertas.get(`${tipo}:${valor}`) ?? 0;
  }
}

/**
 * Painel ao vivo: 10 abas por pessoa e 50 por endereço (um escritório inteiro
 * atrás do mesmo IP cabe folgado). Guardado em `globalThis` para o recarregar
 * do desenvolvimento não zerar a contagem com conexões ainda abertas.
 */
const g = globalThis as unknown as { __tetoPainel?: TetoDeConexoes };
export const tetoDoPainel = g.__tetoPainel ??= new TetoDeConexoes({ usuario: 10, ip: 50 });
