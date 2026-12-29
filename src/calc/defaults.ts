import { rates } from "./rates";
import type { CalculatorInput, Mode } from "./types";

export function defaultInput(mode: Mode = "stundensatz"): CalculatorInput {
  const d = rates.defaults;
  return {
    year: d.year,
    mode,
    wunschNettoMonat: d.wunschNettoMonat,
    stundensatzNetto: d.stundensatzNetto,
    arbeitswochen: d.arbeitswochen,
    urlaubswochen: d.urlaubswochen,
    ausfallwochen: d.ausfallwochen,
    wochenstunden: d.wochenstunden,
    anteilAbrechenbarPercent: d.anteilAbrechenbarPercent,
    betriebsausgaben: d.betriebsausgaben,
    stundenProTag: d.stundenProTag,
    taetigkeit: "freiberufler",
    hebesatzPercent: d.hebesatzPercent,
    krankenversicherung: "gkv",
    gkvKrankengeld: true,
    gkvZusatzbeitragPercent: d.zusatzbeitragPercent,
    pkvMonat: 0,
    kskEigenanteilMonat: 0,
    kinder: 1,
    alterUnter23: false,
    rentenversicherung: "keine",
    veranlagung: "einzeln",
    kirchensteuer: "keine",
    kleinunternehmer: true,
    ustSatz: 0.19,
    umsatzVorjahr: 0,
    umsatzLaufend: 0,
  };
}

/** Spec section 3.5 worked example. */
export function specExampleInput(): CalculatorInput {
  return {
    ...defaultInput("stundensatz"),
    year: 2027,
    wunschNettoMonat: 3000,
    betriebsausgaben: 8000,
    urlaubswochen: 6,
    ausfallwochen: 2,
    wochenstunden: 40,
    anteilAbrechenbarPercent: 60,
    arbeitswochen: 52,
    krankenversicherung: "gkv",
    gkvKrankengeld: true,
    gkvZusatzbeitragPercent: 2.9,
    kinder: 0,
    alterUnter23: false,
    rentenversicherung: "keine",
    taetigkeit: "freiberufler",
    veranlagung: "einzeln",
    kirchensteuer: "keine",
    kleinunternehmer: true,
  };
}
