import { rates } from "./rates";
import type { CalculatorInput, TradeTax } from "./types";

export function tradeTax(gewinn: number, input: CalculatorInput): TradeTax {
  if (input.taetigkeit !== "gewerbe") {
    return { ertrag: 0, messbetrag: 0, gewerbesteuer: 0, anrechnung: 0 };
  }

  const cfg = rates.gewerbesteuer;
  const ertrag =
    Math.floor(Math.max(gewinn, 0) / cfg.ertragSchritt) * cfg.ertragSchritt;
  const messbetrag = Math.max(0, ertrag - cfg.freibetrag) * cfg.messzahl;
  const hebesatz = Math.max(0, input.hebesatzPercent) / 100;
  const gewerbesteuer = messbetrag * hebesatz;
  const anrechnung = Math.min(gewerbesteuer, cfg.anrechnungFaktor * messbetrag);

  return { ertrag, messbetrag, gewerbesteuer, anrechnung };
}
