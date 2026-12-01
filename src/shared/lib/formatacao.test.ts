import { describe, expect, it } from "vitest";
import { formatarPeriodo } from "./formatacao";

describe("formatarPeriodo", () => {
  it("inclui os horários no mesmo dia", () => {
    expect(
      formatarPeriodo("2026-12-05T18:00", "2026-12-05T23:00"),
    ).toBe("05/12/2026 18:00 – 05/12/2026 23:00");
  });

  it("inclui os horários em dias diferentes", () => {
    expect(
      formatarPeriodo("2026-12-05T18:00", "2026-12-07T02:00"),
    ).toBe("05/12/2026 18:00 – 07/12/2026 02:00");
  });

  it("inclui os horários em meses diferentes", () => {
    expect(
      formatarPeriodo("2026-12-31T22:00", "2027-01-01T03:00"),
    ).toBe("31/12/2026 22:00 – 01/01/2027 03:00");
  });

  it("mostra data e hora do início quando não há encerramento", () => {
    expect(formatarPeriodo("2026-12-05T18:00", null)).toBe(
      "05/12/2026 às 18:00",
    );
  });

  it("retorna um traço quando a data inicial é inválida", () => {
    expect(formatarPeriodo("data-invalida", "2026-12-05T23:00")).toBe("—");
  });
});
