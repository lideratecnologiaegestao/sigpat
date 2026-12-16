import { describe, it, expect, beforeAll, afterAll } from "vitest";
import http from "node:http";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { AddressInfo } from "node:net";
import { TetoDeConexoes } from "@/lib/teto-de-conexoes";
import { postarNoEnderecoConferido } from "@/lib/destino-externo";

/** SEC-46: teto de conexões ao vivo por pessoa e por endereço. */
describe("teto de conexões (SEC-46)", () => {
  it("recusa a conexão a mais por pessoa e libera ao fechar", () => {
    const teto = new TetoDeConexoes({ usuario: 2, ip: 10 });
    const a = teto.ocupar({ usuario: "1", ip: "1.1.1.1" });
    const b = teto.ocupar({ usuario: "1", ip: "1.1.1.1" });
    expect(a).toBeTruthy();
    expect(b).toBeTruthy();
    expect(teto.ocupar({ usuario: "1", ip: "1.1.1.1" })).toBeNull();
    // outra pessoa no mesmo endereço passa
    expect(teto.ocupar({ usuario: "2", ip: "1.1.1.1" })).toBeTruthy();

    a!();
    expect(teto.quantas("usuario", "1")).toBe(1);
    expect(teto.ocupar({ usuario: "1", ip: "1.1.1.1" })).toBeTruthy();
  });

  it("recusa pelo endereço, e a recusa não ocupa vaga nenhuma", () => {
    const teto = new TetoDeConexoes({ usuario: 10, ip: 2 });
    teto.ocupar({ usuario: "1", ip: "9.9.9.9" });
    teto.ocupar({ usuario: "2", ip: "9.9.9.9" });
    expect(teto.ocupar({ usuario: "3", ip: "9.9.9.9" })).toBeNull();
    expect(teto.quantas("usuario", "3")).toBe(0);
  });

  it("liberar duas vezes não devolve vaga a mais", () => {
    const teto = new TetoDeConexoes({ usuario: 1, ip: 10 });
    const a = teto.ocupar({ usuario: "1", ip: "x" })!;
    a(); a();
    expect(teto.quantas("usuario", "1")).toBe(0);
    expect(teto.quantas("ip", "x")).toBe(0);
  });
});

/**
 * SEC-47: o webhook conecta no IP que a conferência aprovou, sem resolver o
 * nome de novo. O nome usado aqui (`.invalid`, RFC 2606) não resolve em DNS
 * nenhum: se a requisição chega ao servidor local, foi pelo IP fixado.
 */
describe("webhook no endereço conferido (SEC-47)", () => {
  let servidor: http.Server;
  let porta: number;
  const recebidos: { host?: string; corpo: string; metodo?: string }[] = [];

  beforeAll(async () => {
    servidor = http.createServer((req, res) => {
      let corpo = "";
      req.on("data", (p) => { corpo += p; });
      req.on("end", () => {
        recebidos.push({ host: req.headers.host, corpo, metodo: req.method });
        if (req.url === "/redireciona") {
          res.writeHead(302, { Location: "http://127.0.0.1:1/interno" });
          res.end();
        } else if (req.url === "/devagar") {
          setTimeout(() => res.end("tarde"), 2_000);
        } else {
          res.writeHead(204);
          res.end();
        }
      });
    });
    await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
    porta = (servidor.address() as AddressInfo).port;
  });

  afterAll(async () => {
    servidor.closeAllConnections();
    await new Promise((r) => servidor.close(r));
  });

  it("conecta no IP fixado e manda o nome no Host", async () => {
    const r = await postarNoEnderecoConferido(`http://webhook.exemplo.invalid:${porta}/hook?x=1`, "127.0.0.1",
      { "Content-Type": "application/json" }, '{"ok":true}');
    expect(r.status).toBe(204);
    const ultimo = recebidos.at(-1)!;
    expect(ultimo.host).toBe(`webhook.exemplo.invalid:${porta}`);
    expect(ultimo.corpo).toBe('{"ok":true}');
    expect(ultimo.metodo).toBe("POST");
  });

  it("não segue redirecionamento", async () => {
    const antes = recebidos.length;
    const r = await postarNoEnderecoConferido(`http://webhook.exemplo.invalid:${porta}/redireciona`, "127.0.0.1", {}, "{}");
    expect(r.status).toBe(302);
    expect(recebidos.length).toBe(antes + 1);
  });

  it("respeita o prazo total", async () => {
    await expect(postarNoEnderecoConferido(`http://webhook.exemplo.invalid:${porta}/devagar`, "127.0.0.1", {}, "{}", 300))
      .rejects.toThrow(/não respondeu a tempo/);
  });

  it("recusa endereço conferido que não é IP", async () => {
    await expect(postarNoEnderecoConferido("http://exemplo.invalid/", "nao-e-ip", {}, "{}")).rejects.toThrow(/inválido/);
  });
});

/** As duas pontas estão ligadas no caminho real, não só como funções soltas. */
describe("ligação no caminho real (SEC-46, SEC-47)", () => {
  const ler = (rel: string) => readFileSync(join(__dirname, "..", rel), "utf8");

  it("o painel ao vivo ocupa e libera a vaga do teto", () => {
    const s = ler("src/app/api/painel/eventos/route.ts");
    expect(s).toMatch(/tetoDoPainel\.ocupar\(\{ usuario: String\(s\.userId\), ip: ipDe\(req\) \}\)/);
    expect(s).toMatch(/status: 429/);
    expect(s).toMatch(/inscricao\.sair\(\);\s*liberar\(\);/);
  });

  it("o disparo do webhook usa o endereço conferido, não o fetch", () => {
    const s = ler("src/modules/webhooks-dispatch.ts");
    expect(s).toMatch(/postarNoEnderecoConferido\(hook\.url, destino\.enderecos\[0\]/);
    expect(s).not.toMatch(/\bfetch\(/);
  });
});
