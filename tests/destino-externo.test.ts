import { describe, it, expect } from "vitest";
import { conferirDestino, _internoParaTeste as interno } from "@/lib/destino-externo";

describe("endereços internos", () => {
  const bloqueados = [
    "127.0.0.1", "127.1.2.3",        // loopback
    "10.0.0.1", "10.255.255.255",    // privada
    "172.16.0.1", "172.31.255.254",  // privada
    "192.168.0.1",                   // privada
    "169.254.169.254",               // metadados da nuvem — o alvo clássico
    "100.64.0.1",                    // CGNAT
    "0.0.0.0",
    "224.0.0.1", "255.255.255.255",  // multicast e difusão
    "::1", "::",
    "fc00::1", "fd12:3456::1",       // unique-local
    "fe80::1",                       // link-local
    "::ffff:10.0.0.1",               // IPv4 privado disfarçado de IPv6
  ];
  for (const ip of bloqueados) {
    it(`recusa ${ip}`, () => expect(interno(ip)).toBe(true));
  }

  const liberados = ["8.8.8.8", "1.1.1.1", "172.15.0.1", "172.32.0.1", "192.169.0.1", "2606:4700::1111"];
  for (const ip of liberados) {
    it(`aceita ${ip}`, () => expect(interno(ip)).toBe(false));
  }

  it("recusa o que nem é endereço", () => {
    expect(interno("nada disso")).toBe(true);
    expect(interno("")).toBe(true);
  });
});

describe("conferência do destino de webhook", () => {
  it("recusa endereço da rede interna, mesmo fora de produção", async () => {
    // O bloqueio não depende de NODE_ENV: é a variável que ninguém lembra de
    // trocar ao publicar.
    delete process.env.WEBHOOK_PERMITIR_REDE_INTERNA;
    const v = await conferirDestino("http://127.0.0.1:5432/hook");
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.motivo).toMatch(/rede interna/i);
  });

  it("libera a rede interna só com a permissão explícita", async () => {
    process.env.WEBHOOK_PERMITIR_REDE_INTERNA = "1";
    expect((await conferirDestino("http://127.0.0.1:9000/hook")).ok).toBe(true);
    delete process.env.WEBHOOK_PERMITIR_REDE_INTERNA;
  });

  it("recusa protocolo que não seja http ou https", async () => {
    for (const url of ["file:///etc/passwd", "ftp://exemplo.org", "gopher://exemplo.org"]) {
      const v = await conferirDestino(url);
      expect(v.ok).toBe(false);
    }
  });

  it("recusa endereço malformado", async () => {
    expect((await conferirDestino("nao é uma url")).ok).toBe(false);
  });

  it("recusa credenciais embutidas no endereço", async () => {
    const v = await conferirDestino("https://usuario:senha@exemplo.org/hook");
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.motivo).toContain("usuário e senha");
  });

  it("recusa nome que não resolve", async () => {
    const v = await conferirDestino("https://nome-que-nao-existe.invalid/hook");
    expect(v.ok).toBe(false);
  });
});
