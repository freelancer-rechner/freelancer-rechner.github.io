import { describe, expect, it } from "vitest";
import {
  billableHours,
  forwardFromRevenue,
  reverseFromTargetNet,
} from "../src/calc/calculator";
import { specExampleInput } from "../src/calc/defaults";
import { gkvAssessmentBase, socialContributions } from "../src/calc/social";
import { yearRates } from "../src/calc/rates";
import { tradeTax } from "../src/calc/trade";
import { checkKleinunternehmer } from "../src/calc/kleinunternehmer";

describe("Spec 3.5 worked example", () => {
  const input = specExampleInput();

  it("computes 1,056 billable hours", () => {
    expect(billableHours(input)).toBe(1056);
  });

  it("finds the required revenue, contributions, tax and hourly rate", () => {
    const result = reverseFromTargetNet(input);

    expect(result.reachable).toBe(true);
    expect(result.stunden).toBe(1056);
    expect(result.umsatz).toBeCloseTo(65352.56, 0);
    expect(result.gewinn).toBeCloseTo(57352.56, 0);
    expect(result.social.kv).toBeCloseTo(10036.7, 0);
    expect(result.social.pv).toBeCloseTo(2580.87, 0);
    expect(result.tax.zve).toBeGreaterThanOrEqual(44698);
    expect(result.tax.zve).toBeLessThanOrEqual(44699);
    expect(result.tax.est).toBe(8735);
    expect(result.tax.soli).toBe(0);
    expect(result.stundensatzNetto).toBeCloseTo(61.89, 1);
    expect(result.tagessatz).toBeCloseTo(495.1, 0);
    expect(result.nettoJahr).toBeCloseTo(36000, 1);
  });

  it("matches the forward check at 80,000 € revenue", () => {
    const result = forwardFromRevenue(80000, input);
    expect(result.gewinn).toBe(72000);
    expect(result.social.kv).toBeCloseTo(12600, 5);
    expect(result.social.pv).toBeCloseTo(3240, 5);
    expect(result.tax.zve).toBe(56124);
    expect(result.tax.est).toBe(12763);
    expect(result.tax.soli).toBe(0);
    expect(result.nettoJahr).toBeCloseTo(43397, 0);
    expect(result.nettoMonat).toBeCloseTo(3616, 0);
  });
});

describe("GKV Beitragsbemessungsgrenze and Mindestbemessung", () => {
  it("caps 2027 GKV contributions at the annual ceiling", () => {
    const input = { ...specExampleInput(), krankenversicherung: "gkv" as const };
    const year = yearRates(2027);
    expect(gkvAssessmentBase(100000, year)).toBe(76500);
    const social = socialContributions(100000, input);
    expect(social.bemessung).toBe(76500);
    expect(social.kv).toBeCloseTo(76500 * 0.175, 5);
    expect(social.pv).toBeCloseTo(76500 * 0.045, 5);
  });

  it("applies the 2027 minimum assessment base when profit is low", () => {
    const input = specExampleInput();
    const year = yearRates(2027);
    const minYear = 1376.67 * 12;
    expect(gkvAssessmentBase(5000, year)).toBeCloseTo(minYear, 5);
    const social = socialContributions(5000, input);
    expect(social.kv).toBeCloseTo(minYear * 0.175, 5);
  });

  it("uses 2026 ceilings and the lower childless PV surcharge", () => {
    const input = { ...specExampleInput(), year: 2026 as const };
    const year = yearRates(2026);
    expect(year.bbgKvJahr).toBe(69750);
    expect(gkvAssessmentBase(90000, year)).toBe(69750);
    const social = socialContributions(40000, input);
    expect(social.pv).toBeCloseTo(40000 * 0.042, 5);
  });
});

describe("Gewerbesteuer", () => {
  it("is zero for Freiberufler and applies the allowance for Gewerbe", () => {
    const frei = specExampleInput();
    expect(tradeTax(50000, frei).gewerbesteuer).toBe(0);

    const gewerbe = {
      ...frei,
      taetigkeit: "gewerbe" as const,
      hebesatzPercent: 400,
    };
    const trade = tradeTax(50000, gewerbe);
    expect(trade.ertrag).toBe(50000);
    expect(trade.messbetrag).toBeCloseTo(892.5, 5);
    expect(trade.gewerbesteuer).toBeCloseTo(3570, 5);
    expect(trade.anrechnung).toBeCloseTo(3570, 5);
  });
});

describe("Kleinunternehmer threshold", () => {
  it("allows exactly 25,000 € prior year and 100,000 € current year", () => {
    const ok = checkKleinunternehmer(25000, 100000);
    expect(ok.moeglich).toBe(true);
    expect(ok.restVorjahr).toBe(0);
    expect(ok.restLaufend).toBe(0);
  });

  it("rejects amounts above either hard limit", () => {
    expect(checkKleinunternehmer(25000.01, 10000).moeglich).toBe(false);
    expect(checkKleinunternehmer(10000, 100000.01).moeglich).toBe(false);
  });

  it("warns from 80 % of each threshold", () => {
    const warn = checkKleinunternehmer(20000, 80000);
    expect(warn.moeglich).toBe(true);
    expect(warn.warnungVorjahr).toBe(true);
    expect(warn.warnungLaufend).toBe(true);

    const calm = checkKleinunternehmer(19999, 79999);
    expect(calm.warnungVorjahr).toBe(false);
    expect(calm.warnungLaufend).toBe(false);
  });
});
