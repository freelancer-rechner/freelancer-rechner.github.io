import { describe, expect, it } from "vitest";
import { incomeTax, soli, tariffTax } from "../src/calc/tax";

describe("§ 32a EStG Grundtarif", () => {
  it.each([
    [0, 0],
    [12348, 0],
    [15000, 435],
    [25000, 2850],
    [35000, 5670],
    [45000, 8835],
    [60000, 14233],
    [80000, 22464],
  ])("zvE %i → ESt %i", (zve, expected) => {
    expect(tariffTax(zve)).toBe(expected);
  });

  it("floors zvE to full euros before applying the tariff", () => {
    expect(tariffTax(15000.99)).toBe(435);
  });

  it("applies splitting as 2 × Tarif(zvE / 2)", () => {
    expect(incomeTax(120000, "zusammen")).toBe(28466);
    expect(incomeTax(120000, "einzeln")).toBe(tariffTax(120000));
  });
});

describe("Solidaritätszuschlag", () => {
  it("is zero at and below the single assessment threshold", () => {
    expect(soli(20350, "einzeln")).toBe(0);
    expect(soli(18000, "einzeln")).toBe(0);
  });

  it("uses the Milderungszone just above the threshold", () => {
    expect(soli(21000, "einzeln")).toBe(77.35);
  });

  it("uses the full 5.5 % rate above the Milderungszone", () => {
    expect(soli(40000, "einzeln")).toBe(2200);
  });

  it("uses the doubled threshold for joint assessment", () => {
    expect(soli(40700, "zusammen")).toBe(0);
    expect(soli(40701, "zusammen")).toBeGreaterThan(0);
    expect(soli(40701, "einzeln")).toBeGreaterThan(0);
  });
});
