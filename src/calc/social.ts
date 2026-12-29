import { yearRates } from "./rates";
import type {
  CalculatorInput,
  SocialContributions,
  YearRates,
} from "./types";

export function gkvAssessmentBase(gewinn: number, year: YearRates): number {
  const minYear = year.gkvMindestMonat * 12;
  return Math.min(Math.max(gewinn, minYear), year.bbgKvJahr);
}

export function pvRate(input: CalculatorInput, year: YearRates): number {
  let rate = year.pvSatz;
  const kinderlos = input.kinder <= 0;
  if (kinderlos && !input.alterUnter23) {
    rate += year.pvKinderlosenzuschlag;
  } else if (input.kinder >= 2) {
    const extraKids = Math.min(input.kinder, 5) - 1;
    rate -= extraKids * year.pvAbschlagJeKind;
  }
  return Math.max(0, rate);
}

export function socialContributions(
  gewinn: number,
  input: CalculatorInput,
): SocialContributions {
  const year = yearRates(input.year);
  const hinweise: string[] = [];

  if (input.krankenversicherung === "ksk") {
    const annual = Math.max(0, input.kskEigenanteilMonat) * 12;
    hinweise.push(
      "KSK: Es wird der eingegebene monatliche Eigenanteil verwendet. Die KSK-Bemessung selbst wird nicht geschätzt.",
    );
    return {
      bemessung: 0,
      kv: annual,
      pv: 0,
      rv: 0,
      kvSatz: 0,
      pvSatz: 0,
      hinweise,
    };
  }

  let kv = 0;
  let pv = 0;
  let bemessung = 0;
  let kvSatz = 0;
  let pvSatzUsed = 0;

  if (input.krankenversicherung === "pkv") {
    kv = Math.max(0, input.pkvMonat) * 12;
    hinweise.push(
      "PKV: Der eingegebene Monatsbeitrag enthält Kranken- und Pflegeversicherung.",
    );
  } else {
    bemessung = gkvAssessmentBase(gewinn, year);
    kvSatz =
      (input.gkvKrankengeld ? year.kvAllgemein : year.kvErmaessigt) +
      input.gkvZusatzbeitragPercent / 100;
    pvSatzUsed = pvRate(input, year);
    kv = bemessung * kvSatz;
    pv = bemessung * pvSatzUsed;
    hinweise.push(
      "Vereinfachung: Die GKV wird nach dem Gewinn bemessen. Die tatsächliche Kasse kann abweichen.",
    );
  }

  let rv = 0;
  if (input.rentenversicherung === "einkommensgerecht") {
    rv = Math.min(Math.max(gewinn, 0), year.bbgRvJahr) * year.rvSatz;
    hinweise.push(
      "Freiwillige Rentenversicherung: einkommensgerecht bis zur Beitragsbemessungsgrenze. Ein gesetzlicher Mindestbeitrag ist nicht modelliert.",
    );
  } else if (input.rentenversicherung === "regelbeitrag") {
    rv = year.rvRegelbeitragMonat * 12;
  }

  return { bemessung, kv, pv, rv, kvSatz, pvSatz: pvSatzUsed, hinweise };
}
