import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // `server-only` só existe para o empacotador do Next recusar o módulo no
      // cliente. Fora dele, o pacote lança — e sem este apelido nenhum módulo
      // de negócio poderia ser testado.
      "server-only": fileURLToPath(new URL("./tests/vazio.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    globalSetup: ["./tests/preparar-banco.ts"],
    setupFiles: ["./tests/ambiente.ts"],
    include: ["tests/**/*.test.ts"],
    // As integrações compartilham um esquema de banco: rodá-las em paralelo
    // faria uma apagar os dados da outra.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 120_000,
  },
});
