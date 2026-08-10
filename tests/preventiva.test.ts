import { describe, it, expect } from "vitest";
import { proximaData, INTERVALOS } from "@/modules/maintenance";

const dia = (iso: string) => new Date(`${iso}T12:00:00`);
const iso = (d: Date | null) => d?.toISOString().slice(0, 10);

describe("próxima data do plano periódico", () => {
  it("soma meses como meses, e não como 30 dias", () => {
    // "de seis em seis meses" cai no mesmo dia do sexto mês
    expect(iso(proximaData(dia("2026-01-15"), "months", 6))).toBe("2026-07-15");
    expect(iso(proximaData(dia("2026-03-10"), "months", 12))).toBe("2027-03-10");
    expect(iso(proximaData(dia("2026-08-31"), "months", 1))).toBe("2026-09-30");
  });

  it("não escorrega de mês quando o dia não existe no destino", () => {
    // 31/01 + 1 mês é 28/02, e não 03/03 como daria a soma ingênua
    expect(iso(proximaData(dia("2026-01-31"), "months", 1))).toBe("2026-02-28");
    expect(iso(proximaData(dia("2024-01-31"), "months", 1))).toBe("2024-02-29"); // bissexto
    expect(iso(proximaData(dia("2026-05-31"), "months", 1))).toBe("2026-06-30");
  });

  it("atravessa o ano", () => {
    expect(iso(proximaData(dia("2026-11-20"), "months", 3))).toBe("2027-02-20");
    expect(iso(proximaData(dia("2026-12-31"), "months", 2))).toBe("2027-02-28");
  });

  it("soma dias quando o intervalo é em dias", () => {
    expect(iso(proximaData(dia("2026-01-01"), "days", 30))).toBe("2026-01-31");
    expect(iso(proximaData(dia("2026-02-27"), "days", 3))).toBe("2026-03-02");
  });

  it("quilometragem e horas não avançam por calendário", () => {
    // não há data a calcular: o plano vence pela medida, não pelo relógio
    expect(proximaData(dia("2026-01-01"), "km", 10_000)).toBeNull();
    expect(proximaData(dia("2026-01-01"), "hours", 500)).toBeNull();
  });

  it("não altera a data recebida", () => {
    const origem = dia("2026-01-15");
    proximaData(origem, "months", 6);
    expect(iso(origem)).toBe("2026-01-15");
  });
});

describe("unidades de intervalo", () => {
  it("meses vem primeiro — é como a rotina é combinada", () => {
    expect(INTERVALOS[0].valor).toBe("months");
  });

  it("cobre calendário e medida de uso", () => {
    expect(INTERVALOS.map((i) => i.valor).sort()).toEqual(["days", "hours", "km", "months"]);
  });
});
