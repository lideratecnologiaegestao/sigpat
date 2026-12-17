/**
 * Triagem do Semgrep e do Trivy (16/12/2026, SECURITY_TESTS.md §3.1): o que
 * foi corrigido não pode voltar sem que um teste quebre.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = join(__dirname, "..");
const ler = (p: string) => readFileSync(join(raiz, p), "utf8");

const WORKFLOWS = [".github/workflows/ci.yml", ".github/workflows/seguranca.yml"];
const NGINX = ["deploy/nginx/sigpat.conf", "deploy/hml/nginx/sigpat.conf"];

describe("triagem das varreduras", () => {
  it("toda action de terceiros está fixada pelo commit, não pela etiqueta", () => {
    for (const arq of WORKFLOWS) {
      const usos = ler(arq).match(/uses:\s*\S+/g) ?? [];
      expect(usos.length, arq).toBeGreaterThan(0);
      for (const u of usos) expect(u, `${arq}: ${u}`).toMatch(/@[0-9a-f]{40}$/);
    }
  });

  it("o nome do ramo não é interpolado dentro do script do Gitleaks", () => {
    const yml = ler(".github/workflows/seguranca.yml");
    expect(yml).not.toMatch(/--log-opts="[^"]*\$\{\{/);
    expect(yml).toContain("RAMO_BASE: ${{ github.base_ref }}");
  });

  it("o nginx não repassa Upgrade nem Connection do cliente (h2c)", () => {
    for (const arq of NGINX) {
      const conf = ler(arq);
      expect(conf, arq).not.toMatch(/proxy_set_header\s+(Upgrade|Connection)\b/);
      expect(conf, arq).not.toContain("$http_upgrade;");
    }
  });

  it("a publicação recarrega o nginx (senão a configuração nova não vale)", () => {
    for (const arq of ["deploy/publicar.sh", "deploy/publicar-hml.sh"]) {
      expect(ler(arq), arq).toMatch(/nginx -t -q && docker compose exec -T nginx nginx -s reload/);
    }
  });

  it("a imagem aplica as correções do Debian ao montar", () => {
    const docker = ler("Dockerfile");
    const runtime = docker.slice(docker.indexOf("AS runtime"));
    expect(runtime).toMatch(/apt-get upgrade -y/);
  });

  it("o AES-GCM fixa o tamanho da etiqueta nos dois sentidos", () => {
    const cifra = ler("src/lib/cifra-segredo.ts");
    expect(cifra.match(/authTagLength: TAG_BYTES/g)?.length).toBe(2);
  });
});
