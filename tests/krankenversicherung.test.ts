import { describe, expect, it } from "vitest";
import { krankenversicherungBeitrag } from "../src/calc/krankenversicherung";
import { yearRates } from "../src/calc/rates";

describe("Krankenversicherung 2027", () => {
  const year = yearRates(2027);

  it("uses the official 2027 assessment limits", () => {
    expect(year.bbgKvMonat).toBe(6375);
    expect(year.gkvMindestMonat).toBe(1376.67);
    expect(year.kvAllgemein).toBe(0.146);
    expect(year.kvErmaessigt).toBe(0.14);
    expect(year.zusatzbeitragDurchschnitt).toBe(0.029);
    expect(year.pvSatz).toBe(0.036);
    expect(year.pvKinderlosenzuschlag).toBe(0.009);
  });

  it("applies the minimum base below 1.376,67 €", () => {
    const result = krankenversicherungBeitrag({
      year: 2027,
      gewinnMonat: 800,
      krankengeld: true,
      zusatzbeitragPercent: 2.9,
      kinder: 1,
      alterUnter23: false,
    });
    expect(result.mindestbemessung).toBe(true);
    expect(result.bemessungsgrenze).toBe(false);
    expect(result.bemessungMonat).toBe(1376.67);
    expect(result.kvMonat).toBe(240.92);
    expect(result.pvMonat).toBe(49.56);
    expect(result.summeMonat).toBe(290.48);
  });

  it("caps the base at 6.375 € and adds the childless surcharge", () => {
    const result = krankenversicherungBeitrag({
      year: 2027,
      gewinnMonat: 9000,
      krankengeld: false,
      zusatzbeitragPercent: 2.9,
      kinder: 0,
      alterUnter23: false,
    });
    expect(result.bemessungsgrenze).toBe(true);
    expect(result.bemessungMonat).toBe(6375);
    expect(result.pvSatz).toBeCloseTo(0.045, 5);
    expect(result.kvMonat).toBe(1077.38);
    expect(result.pvMonat).toBe(286.88);
  });

  it("uses the entered profit between the limits", () => {
    const result = krankenversicherungBeitrag({
      year: 2027,
      gewinnMonat: 3000,
      krankengeld: true,
      zusatzbeitragPercent: 2.9,
      kinder: 1,
      alterUnter23: false,
    });
    expect(result.mindestbemessung).toBe(false);
    expect(result.bemessungsgrenze).toBe(false);
    expect(result.bemessungMonat).toBe(3000);
    expect(result.summeJahr).toBeCloseTo(result.summeMonat * 12, 2);
  });
});
