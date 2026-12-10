import { describe, it, expect, vi, afterEach } from "vitest";
import {
  lerAviso, Agrupador, cartoesAfetados, eventoDeMudanca, TABELAS_DO_CARTAO,
} from "@/lib/painel-avisos";

/** A parte pura do painel ao vivo (PERF-08): sem banco, sem rede. */
describe("aviso do painel ao vivo", () => {
  afterEach(() => vi.useRealTimers());

  it("lê só o formato '<organização>:<tabela>'", () => {
    expect(lerAviso("12:assets")).toEqual({ org: 12, tabela: "assets" });
    expect(lerAviso("7:vehicle_trips")).toEqual({ org: 7, tabela: "vehicle_trips" });
    // qualquer coisa além disso é descartada: o canal não carrega dado
    for (const ruim of ["12:assets:99", "12:{\"nome\":\"x\"}", "assets", ":assets", "x:assets", "12:Assets", "12: assets", ""]) {
      expect(lerAviso(ruim), ruim).toBeNull();
    }
  });

  it("agrupa a rajada de cada organização numa entrega só, sem misturar organizações", () => {
    vi.useFakeTimers();
    const entregas: [number, string[]][] = [];
    const a = new Agrupador((org, t) => entregas.push([org, [...t].sort()]), 2_000);

    a.avisar(1, "assets");
    a.avisar(1, "movements");
    a.avisar(1, "assets");
    a.avisar(2, "vehicles");
    vi.advanceTimersByTime(1_999);
    expect(entregas).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(entregas).toEqual([[1, ["assets", "movements"]], [2, ["vehicles"]]]);

    a.avisar(1, "reservas");
    vi.advanceTimersByTime(2_000);
    expect(entregas.at(-1)).toEqual([1, ["reservas"]]);
  });

  it("recarrega só os cartões do painel que dependem do que mudou", () => {
    expect(cartoesAfetados(["vehicle_fines"], ["resumo", "multas-sem-condutor", "frota"])).toEqual(["multas-sem-condutor"]);
    expect(cartoesAfetados(["assets"], ["resumo", "frota", "atalhos"])).toEqual(["resumo"]);
    expect(cartoesAfetados(["users"], ["resumo", "frota"])).toEqual([]);
  });

  it("o evento leva só as chaves dos cartões", () => {
    expect(eventoDeMudanca(["resumo", "frota"])).toBe('event: mudanca\ndata: {"cartoes":["resumo","frota"]}\n\n');
  });

  it("toda tabela do mapa é nome de tabela, no formato que o aviso aceita", () => {
    for (const [cartao, tabelas] of Object.entries(TABELAS_DO_CARTAO)) {
      for (const t of tabelas) expect(lerAviso(`1:${t}`), `${cartao} → ${t}`).not.toBeNull();
    }
  });
});
