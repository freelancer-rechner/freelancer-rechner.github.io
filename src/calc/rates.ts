import ratesJson from "../data/rates.json";
import type { RatesFile, Year, YearRates } from "./types";

export const rates = ratesJson as RatesFile;

export function yearRates(year: Year): YearRates {
  return rates.years[String(year) as "2026" | "2027"];
}
