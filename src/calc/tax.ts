import { rates } from "./rates";
import type { Assessment, IncomeTaxTariff } from "./types";

export function floorEuro(value: number): number {
  return Math.floor(value + 1e-9);
}

export function floorCent(value: number): number {
  return Math.floor(value * 100 + 1e-9) / 100;
}

export function tariffTax(zvE: number, tariff: IncomeTaxTariff = rates.incomeTax): number {
  const x = floorEuro(Math.max(0, zvE));
  if (x <= tariff.grundfreibetrag) return 0;

  if (x <= tariff.zone1Max) {
    const y = (x - tariff.zone1.offset) / 10_000;
    return floorEuro((tariff.zone1.a * y + tariff.zone1.b) * y);
  }

  if (x <= tariff.zone2Max) {
    const z = (x - tariff.zone2.offset) / 10_000;
    return floorEuro((tariff.zone2.a * z + tariff.zone2.b) * z + tariff.zone2.c);
  }

  if (x <= tariff.zone3Max) {
    return floorEuro(tariff.zone3.rate * x - tariff.zone3.subtract);
  }

  return floorEuro(tariff.zone4.rate * x - tariff.zone4.subtract);
}

export function incomeTax(
  zvE: number,
  assessment: Assessment,
  tariff: IncomeTaxTariff = rates.incomeTax,
): number {
  const x = floorEuro(Math.max(0, zvE));
  if (assessment === "zusammen") {
    return 2 * tariffTax(Math.floor(x / 2), tariff);
  }
  return tariffTax(x, tariff);
}

export function soli(
  est: number,
  assessment: Assessment,
  config = rates.soli,
): number {
  const tax = Math.max(0, est);
  const freigrenze =
    assessment === "zusammen" ? config.freigrenzeJoint : config.freigrenzeSingle;
  if (tax <= freigrenze) return 0;
  const full = config.rate * tax;
  const milderung = config.milderungRate * (tax - freigrenze);
  return floorCent(Math.min(full, milderung));
}

export function churchTax(est: number, rate: number): number {
  if (rate <= 0) return 0;
  return floorCent(Math.max(0, est) * rate);
}
