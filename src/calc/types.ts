export type Year = 2026 | 2027;
export type Mode = "stundensatz" | "netto" | "kleinunternehmer";
export type Activity = "freiberufler" | "gewerbe";
export type Health = "gkv" | "pkv" | "ksk";
export type Pension = "keine" | "einkommensgerecht" | "regelbeitrag";
export type Assessment = "einzeln" | "zusammen";
export type Church = "keine" | "8" | "9";
export type VatRate = 0.19 | 0.07;

export interface CalculatorInput {
  year: Year;
  mode: Mode;
  wunschNettoMonat: number;
  stundensatzNetto: number;
  arbeitswochen: number;
  urlaubswochen: number;
  ausfallwochen: number;
  wochenstunden: number;
  anteilAbrechenbarPercent: number;
  betriebsausgaben: number;
  stundenProTag: number;
  taetigkeit: Activity;
  hebesatzPercent: number;
  krankenversicherung: Health;
  gkvKrankengeld: boolean;
  gkvZusatzbeitragPercent: number;
  pkvMonat: number;
  kskEigenanteilMonat: number;
  kinder: number;
  alterUnter23: boolean;
  rentenversicherung: Pension;
  veranlagung: Assessment;
  kirchensteuer: Church;
  kleinunternehmer: boolean;
  ustSatz: VatRate;
  umsatzVorjahr: number;
  umsatzLaufend: number;
}

export interface YearRates {
  bbgKvMonat: number;
  bbgKvJahr: number;
  bbgRvMonat: number;
  bbgRvJahr: number;
  bezugsgroesseMonat: number;
  gkvMindestMonat: number;
  kvAllgemein: number;
  kvErmaessigt: number;
  zusatzbeitragDurchschnitt: number;
  pvSatz: number;
  pvKinderlosenzuschlag: number;
  pvAbschlagJeKind: number;
  rvSatz: number;
  rvRegelbeitragMonat: number;
  kuenstlersozialabgabe: number;
}

export interface IncomeTaxTariff {
  grundfreibetrag: number;
  zone1Max: number;
  zone2Max: number;
  zone3Max: number;
  zone1: { a: number; b: number; offset: number };
  zone2: { a: number; b: number; c: number; offset: number };
  zone3: { rate: number; subtract: number };
  zone4: { rate: number; subtract: number };
}

export interface RatesFile {
  stand: string;
  standLabel: string;
  disclaimerYearNote2027: string;
  incomeTax: IncomeTaxTariff & { source: string; note: string };
  soli: {
    source: string;
    rate: number;
    milderungRate: number;
    freigrenzeSingle: number;
    freigrenzeJoint: number;
    note: string;
  };
  kirchensteuer: { none: number; bwBy: number; other: number };
  kleinunternehmer: {
    source: string;
    vorjahrMax: number;
    laufendMax: number;
    warnRatio: number;
    verzichtJahre: number;
  };
  sonderausgabenPauschbetrag: { single: number; joint: number };
  gewerbesteuer: {
    source: string;
    freibetrag: number;
    messzahl: number;
    ertragSchritt: number;
    anrechnungFaktor: number;
    defaultHebesatzPercent: number;
  };
  umsatzsteuer: { standard: number; reduced: number };
  defaults: {
    year: Year;
    wunschNettoMonat: number;
    stundensatzNetto: number;
    arbeitswochen: number;
    urlaubswochen: number;
    ausfallwochen: number;
    wochenstunden: number;
    anteilAbrechenbarPercent: number;
    betriebsausgaben: number;
    stundenProTag: number;
    hebesatzPercent: number;
    zusatzbeitragPercent: number;
    ustSatz: number;
  };
  reverseSearch: { umsatzMin: number; umsatzMax: number; iterations: number };
  years: Record<"2026" | "2027", YearRates>;
  sources: { label: string; url: string }[];
}

export interface SocialContributions {
  bemessung: number;
  kv: number;
  pv: number;
  rv: number;
  kvSatz: number;
  pvSatz: number;
  hinweise: string[];
}

export interface TradeTax {
  ertrag: number;
  messbetrag: number;
  gewerbesteuer: number;
  anrechnung: number;
}

export interface TaxBreakdown {
  zve: number;
  est: number;
  estNachAnrechnung: number;
  soli: number;
  kist: number;
  gewerbesteuer: number;
  anrechnung: number;
}

export interface ForwardResult {
  umsatz: number;
  gewinn: number;
  stunden: number;
  social: SocialContributions;
  trade: TradeTax;
  tax: TaxBreakdown;
  nettoJahr: number;
  nettoMonat: number;
  ruecklageMonat: number;
  steuernSumme: number;
  svSumme: number;
}

export interface ReverseResult extends ForwardResult {
  stundensatzNetto: number;
  tagessatz: number;
  stundensatzBrutto: number | null;
  reachable: boolean;
}

export interface KleinunternehmerResult {
  moeglich: boolean;
  vorjahrOk: boolean;
  laufendOk: boolean;
  restVorjahr: number;
  restLaufend: number;
  warnungVorjahr: boolean;
  warnungLaufend: boolean;
  hinweise: string[];
}
