import { rates } from "./rates";
import { socialContributions } from "./social";
import { churchTax, floorEuro, incomeTax, soli } from "./tax";
import { tradeTax } from "./trade";
import type {
  CalculatorInput,
  ForwardResult,
  ReverseResult,
} from "./types";

export function billableHours(input: CalculatorInput): number {
  const weeks = Math.max(
    0,
    input.arbeitswochen - input.urlaubswochen - input.ausfallwochen,
  );
  const share = Math.max(0, input.anteilAbrechenbarPercent) / 100;
  return weeks * Math.max(0, input.wochenstunden) * share;
}

export function churchRate(input: CalculatorInput): number {
  if (input.kirchensteuer === "8") return rates.kirchensteuer.bwBy;
  if (input.kirchensteuer === "9") return rates.kirchensteuer.other;
  return rates.kirchensteuer.none;
}

export function taxableIncome(
  gewinn: number,
  kv: number,
  pv: number,
  rv: number,
  input: CalculatorInput,
): number {
  const pausch =
    input.veranlagung === "zusammen"
      ? rates.sonderausgabenPauschbetrag.joint
      : rates.sonderausgabenPauschbetrag.single;
  return Math.max(0, gewinn - kv - pv - rv - pausch);
}

export function forwardFromRevenue(
  umsatz: number,
  input: CalculatorInput,
): ForwardResult {
  const gewinn = umsatz - input.betriebsausgaben;
  const social = socialContributions(gewinn, input);
  const trade = tradeTax(gewinn, input);
  const zveRaw = taxableIncome(gewinn, social.kv, social.pv, social.rv, input);
  const zve = floorEuro(zveRaw);
  const est = incomeTax(zve, input.veranlagung);
  const estNachAnrechnung = Math.max(0, est - trade.anrechnung);
  const soliAmount = soli(estNachAnrechnung, input.veranlagung);
  const kist = churchTax(estNachAnrechnung, churchRate(input));
  const nettoJahr =
    gewinn -
    social.kv -
    social.pv -
    social.rv -
    estNachAnrechnung -
    soliAmount -
    kist -
    trade.gewerbesteuer;
  const steuernSumme =
    estNachAnrechnung + soliAmount + kist + trade.gewerbesteuer;
  const svSumme = social.kv + social.pv + social.rv;
  const ruecklageMonat = (steuernSumme + svSumme) / 12;

  return {
    umsatz,
    gewinn,
    stunden: billableHours(input),
    social,
    trade,
    tax: {
      zve,
      est,
      estNachAnrechnung,
      soli: soliAmount,
      kist,
      gewerbesteuer: trade.gewerbesteuer,
      anrechnung: trade.anrechnung,
    },
    nettoJahr,
    nettoMonat: nettoJahr / 12,
    ruecklageMonat,
    steuernSumme,
    svSumme,
  };
}

export function revenueFromHourlyRate(input: CalculatorInput): number {
  return Math.max(0, input.stundensatzNetto) * billableHours(input);
}

export function reverseFromTargetNet(input: CalculatorInput): ReverseResult {
  const target = Math.max(0, input.wunschNettoMonat) * 12;
  const { umsatzMin, umsatzMax, iterations } = rates.reverseSearch;
  const hours = billableHours(input);
  const dayHours = input.stundenProTag > 0 ? input.stundenProTag : 8;

  const atMax = forwardFromRevenue(umsatzMax, input);
  if (atMax.nettoJahr < target) {
    const stundensatz = hours > 0 ? umsatzMax / hours : 0;
    return {
      ...atMax,
      stundensatzNetto: stundensatz,
      tagessatz: stundensatz * dayHours,
      stundensatzBrutto: input.kleinunternehmer
        ? null
        : stundensatz * (1 + input.ustSatz),
      reachable: false,
    };
  }

  let lo = umsatzMin;
  let hi = umsatzMax;
  for (let i = 0; i < iterations; i += 1) {
    const mid = (lo + hi) / 2;
    const netto = forwardFromRevenue(mid, input).nettoJahr;
    if (netto < target) lo = mid;
    else hi = mid;
  }

  const result = forwardFromRevenue(hi, input);
  const stundensatz = hours > 0 ? result.umsatz / hours : 0;
  return {
    ...result,
    stundensatzNetto: stundensatz,
    tagessatz: stundensatz * dayHours,
    stundensatzBrutto: input.kleinunternehmer
      ? null
      : stundensatz * (1 + input.ustSatz),
    reachable: true,
  };
}

export function dayRate(hourly: number, input: CalculatorInput): number {
  const dayHours = input.stundenProTag > 0 ? input.stundenProTag : 8;
  return hourly * dayHours;
}

export function grossHourly(hourly: number, input: CalculatorInput): number | null {
  return input.kleinunternehmer ? null : hourly * (1 + input.ustSatz);
}
