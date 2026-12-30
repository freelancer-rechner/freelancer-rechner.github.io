import { pvRate } from "./social";
import { yearRates } from "./rates";
import type { CalculatorInput, Year } from "./types";

export interface KvInput {
  year: Year;
  gewinnMonat: number;
  krankengeld: boolean;
  zusatzbeitragPercent: number;
  kinder: number;
  alterUnter23: boolean;
}

export interface KvResult {
  bemessungMonat: number;
  mindestbemessung: boolean;
  bemessungsgrenze: boolean;
  kvSatz: number;
  pvSatz: number;
  kvMonat: number;
  pvMonat: number;
  summeMonat: number;
  kvJahr: number;
  pvJahr: number;
  summeJahr: number;
}

function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function krankenversicherungBeitrag(input: KvInput): KvResult {
  const year = yearRates(input.year);
  const gewinn = Math.max(0, input.gewinnMonat);
  const mindest = year.gkvMindestMonat;
  const cap = year.bbgKvMonat;
  const bemessungMonat = Math.min(Math.max(gewinn, mindest), cap);
  const kvSatz =
    (input.krankengeld ? year.kvAllgemein : year.kvErmaessigt) +
    Math.max(0, input.zusatzbeitragPercent) / 100;
  const pvSatz = pvRate(
    {
      kinder: input.kinder,
      alterUnter23: input.alterUnter23,
    } as CalculatorInput,
    year,
  );
  const kvMonat = cents(bemessungMonat * kvSatz);
  const pvMonat = cents(bemessungMonat * pvSatz);
  const summeMonat = cents(kvMonat + pvMonat);

  return {
    bemessungMonat,
    mindestbemessung: gewinn < mindest,
    bemessungsgrenze: gewinn > cap,
    kvSatz,
    pvSatz,
    kvMonat,
    pvMonat,
    summeMonat,
    kvJahr: cents(kvMonat * 12),
    pvJahr: cents(pvMonat * 12),
    summeJahr: cents(summeMonat * 12),
  };
}
