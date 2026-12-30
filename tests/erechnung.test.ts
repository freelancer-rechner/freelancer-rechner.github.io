import { describe, expect, it } from "vitest";
import { checkErechnung } from "../src/calc/erechnung";

const base = {
  umsatzVorjahr: 120000,
  kleinunternehmer: false,
  empfaenger: "b2b-inland" as const,
  betragBrutto: 1190,
  leistungJahr: 2027 as const,
};

describe("E-Rechnung-Pflicht", () => {
  it("keeps receiving mandatory and allows the 2027 transition up to 800.000 €", () => {
    const result = checkErechnung(base);
    expect(result.empfangSeit2025).toBe(true);
    expect(result.ausstellungPflicht).toBe(false);
    expect(result.ab).toContain("2027");
  });

  it("requires issuing in 2027 above the prior-year threshold", () => {
    const result = checkErechnung({ ...base, umsatzVorjahr: 800000.01 });
    expect(result.ausstellungPflicht).toBe(true);
    expect(result.ab).toContain("2027");
  });

  it("requires issuing from 2028 even below the threshold", () => {
    const result = checkErechnung({ ...base, leistungJahr: 2028 });
    expect(result.ausstellungPflicht).toBe(true);
    expect(result.ab).toContain("2028");
  });

  it("exempts Kleinunternehmer, B2C, foreign customers and amounts up to 250 €", () => {
    expect(checkErechnung({ ...base, kleinunternehmer: true }).ausstellungPflicht).toBe(false);
    expect(checkErechnung({ ...base, empfaenger: "b2c" }).ausstellungPflicht).toBe(false);
    expect(checkErechnung({ ...base, empfaenger: "ausland" }).ausstellungPflicht).toBe(false);
    expect(checkErechnung({ ...base, betragBrutto: 250 }).ausstellungPflicht).toBe(false);
    expect(checkErechnung({ ...base, umsatzVorjahr: 900000, betragBrutto: 250 }).ausstellungPflicht).toBe(
      false,
    );
  });
});
