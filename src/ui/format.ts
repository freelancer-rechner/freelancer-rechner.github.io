const euro = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const euroWhole = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const number = new Intl.NumberFormat("de-DE", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const number2 = new Intl.NumberFormat("de-DE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatEuro(value: number): string {
  return euro.format(value);
}

export function formatEuroWhole(value: number): string {
  return euroWhole.format(Math.round(value));
}

export function formatNumber(value: number): string {
  return number.format(value);
}

export function formatRate(value: number): string {
  return `${number2.format(value)} €`;
}

export function formatHours(value: number): string {
  return `${number.format(value)} h`;
}

export function formatPercent(value: number): string {
  return `${number.format(value)} %`;
}
