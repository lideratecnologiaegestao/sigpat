import { describe, it, expect } from "vitest";
import { tipoDaImagem, nomeDeArquivo, saveUpload } from "@/lib/uploads";
import { podeAbrir, permissaoDaRota, PERMISSAO_DE_PLATAFORMA } from "@/lib/rotas";
import { eErroInterno, mensagemSegura } from "@/lib/resposta-api";
import { DrizzleQueryError } from "drizzle-orm/errors";

/**
 * Validação das correções de arquivos, rotas de plataforma e mensagens
 * (docs/security/SECURITY_AUDIT.md: SEC-11, SEC-16, SEC-19).
 */

const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const JPG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const arquivo = (bytes: Uint8Array, nome = "foto.jpg") => new File([Buffer.from(bytes)], nome);

describe("SEC-16 — upload só de imagem, só dentro da pasta", () => {
  it("o tipo vem do conteúdo, não do nome", () => {
    expect(tipoDaImagem(PNG)).toBe("png");
    expect(tipoDaImagem(JPG)).toBe("jpg");
    expect(tipoDaImagem(new TextEncoder().encode("GIF89a...."))).toBe("gif");
    expect(tipoDaImagem(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 "))).toBe("webp");
    expect(tipoDaImagem(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
    expect(tipoDaImagem(new TextEncoder().encode("<html><script>"))).toBeNull();
  });

  it("o tombo digitado vira nome de arquivo seguro", () => {
    expect(nomeDeArquivo("../../../public/x")).toBe("public_x");
    expect(nomeDeArquivo("PAT-0001/2026")).toBe("PAT-0001_2026");
    expect(nomeDeArquivo("..")).toBe("arquivo");
  });

  it.each([
    ["../public", "x"], ["assets/../..", "x"], ["/etc", "x"], ["assets\\..", "x"],
    ["assets", "../../public/x"], ["assets", "a/b"], ["assets", ""], ["loans/NaN", "x"],
  ])("recusa pasta %s / nome %s antes de gravar", async (pasta, nome) => {
    await expect(saveUpload(arquivo(JPG), pasta, nome)).rejects.toThrow(/inválid/);
  });

  it("recusa o que não é imagem, mesmo com nome .jpg", async () => {
    await expect(saveUpload(arquivo(new TextEncoder().encode("<html>"), "x.jpg"), "assets", "teste"))
      .rejects.toThrow(/não é uma imagem/);
  });
});

describe("SEC-11 — telas da plataforma", () => {
  const todas = ["org:manage", "org:create", "org:delete", "user:manage", "role:manage"];

  it.each(["/config/backups", "/config/organizacoes", "/config/organizacoes/novo", "/config/identidade"])(
    "%s não abre nem com todas as permissões de organização", (rota) => {
      expect(permissaoDaRota(rota)).toBe(PERMISSAO_DE_PLATAFORMA);
      expect(podeAbrir(rota, todas, false)).toBe(false);
      expect(podeAbrir(rota, [`${PERMISSAO_DE_PLATAFORMA.split(":")[0]}:x`], false)).toBe(false);
      expect(podeAbrir(rota, [], true)).toBe(true); // superadministrador
    });

  it("as demais telas de configuração seguem com a permissão de organização", () => {
    expect(podeAbrir("/config/usuarios", ["user:view"], false)).toBe(true);
    expect(podeAbrir("/config/usuarios/5.0", [], false)).toBe(false);
  });
});

describe("SEC-19 — erro interno não vai para a tela", () => {
  it("erro do Postgres e do disco viram mensagem genérica", () => {
    const pg = Object.assign(new Error('insert or update on table "x" violates foreign key constraint "y"'), { code: "23503" });
    const fs = Object.assign(new Error("EACCES: permission denied, open '/app/storage/uploads/x'"), { code: "EACCES", syscall: "open" });
    expect(eErroInterno(pg)).toBe(true);
    expect(eErroInterno(fs)).toBe(true);
    expect(mensagemSegura(pg)).not.toMatch(/foreign key|table/);
    expect(mensagemSegura(fs)).not.toMatch(/storage|EACCES/);
  });

  it("a falha embrulhada pelo Drizzle 0.44+ também vira mensagem genérica (SEC-44)", () => {
    const pg = Object.assign(new Error('duplicate key value violates unique constraint "assets_tag_uq"'), { code: "23505" });
    const embrulhada = new DrizzleQueryError("insert into \"assets\" (\"asset_tag\") values ($1)", ["T-1"], pg);
    expect(eErroInterno(embrulhada)).toBe(true);
    expect(mensagemSegura(embrulhada)).not.toMatch(/assets|duplicate|insert|T-1/);
  });

  it("mensagem de negócio passa", () => {
    expect(mensagemSegura(new Error("Este bem já está entregue."))).toBe("Este bem já está entregue.");
  });
});

describe("rotas que servem imagem (V2-ARQ-01)", () => {
  const rotas = ["src/app/api/branding/[tipo]/route.ts", "src/app/api/media/[...path]/route.ts"];

  it("nenhuma serve SVG: aberto direto, ele roda script na origem do SIGPAT", async () => {
    const { readFileSync } = await import("node:fs");
    for (const r of rotas) {
      const tipos = /const TIPOS[^{]*\{([^}]*)\}/.exec(readFileSync(r, "utf8"))?.[1] ?? "";
      expect(tipos, r).toContain("image/png");
      expect(tipos.toLowerCase(), r).not.toContain("svg");
    }
  });

  it("as duas respondem com CSP sandbox e nosniff", async () => {
    const { readFileSync } = await import("node:fs");
    for (const r of rotas) {
      const t = readFileSync(r, "utf8");
      expect(t, r).toContain(`"Content-Security-Policy": "default-src 'none'; sandbox"`);
      expect(t, r).toContain(`"X-Content-Type-Options": "nosniff"`);
    }
  });
});
