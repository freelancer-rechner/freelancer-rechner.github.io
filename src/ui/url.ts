import { defaultInput } from "../calc/defaults";
import type {
  Activity,
  Assessment,
  CalculatorInput,
  Church,
  Health,
  Mode,
  Pension,
  VatRate,
  Year,
} from "../calc/types";

const MODES: Mode[] = ["stundensatz", "netto", "kleinunternehmer"];
const STATE_KEYS = [
  "modus",
  "jahr",
  "netto",
  "satz",
  "wochen",
  "urlaub",
  "ausfall",
  "std",
  "abr",
  "kosten",
  "tag",
  "taetigkeit",
  "hebesatz",
  "kv",
  "kg",
  "zusatz",
  "pkv",
  "ksk",
  "kinder",
  "u23",
  "rv",
  "veranlagung",
  "kist",
  "ku",
  "ust",
  "vorjahr",
  "laufend",
];

function num(params: URLSearchParams, key: string, fallback: number): number {
  const raw = params.get(key);
  if (raw === null || raw === "") return fallback;
  const value = Number(raw.replace(",", "."));
  return Number.isFinite(value) ? value : fallback;
}

function bool(params: URLSearchParams, key: string, fallback: boolean): boolean {
  const raw = params.get(key);
  if (raw === null) return fallback;
  return raw === "1" || raw === "true" || raw === "ja";
}

function oneOf<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const raw = params.get(key);
  return allowed.includes(raw as T) ? (raw as T) : fallback;
}

export function modeFromPath(pathname: string): Mode | null {
  if (pathname.includes("kleinunternehmer-grenze-rechner")) return "kleinunternehmer";
  if (pathname.includes("netto-rechner-selbststaendige")) return "netto";
  if (pathname.includes("tagessatz-rechner")) return "stundensatz";
  if (pathname.includes("freelancer-stundensatz-rechner")) return "stundensatz";
  return null;
}

function paramsFrom(raw: string): URLSearchParams {
  const trimmed = raw.startsWith("#") || raw.startsWith("?") ? raw.slice(1) : raw;
  return new URLSearchParams(trimmed);
}

export function hasStateParams(raw: string): boolean {
  const params = paramsFrom(raw);
  return STATE_KEYS.some((key) => params.has(key));
}

/** Prefer the fragment. Fall back to legacy query strings from old shared links. */
export function stateParamsFromLocation(search: string, hash: string): URLSearchParams {
  if (hasStateParams(hash)) return paramsFrom(hash);
  return paramsFrom(search);
}

export function readInputFromParams(
  params: URLSearchParams,
  fallbackMode: Mode,
): CalculatorInput {
  const base = defaultInput(fallbackMode);
  const yearRaw = num(params, "jahr", base.year);
  const year: Year = yearRaw === 2026 ? 2026 : 2027;
  const ust = num(params, "ust", 19);

  return {
    ...base,
    year,
    mode: oneOf(params, "modus", MODES, fallbackMode),
    wunschNettoMonat: num(params, "netto", base.wunschNettoMonat),
    stundensatzNetto: num(params, "satz", base.stundensatzNetto),
    arbeitswochen: num(params, "wochen", base.arbeitswochen),
    urlaubswochen: num(params, "urlaub", base.urlaubswochen),
    ausfallwochen: num(params, "ausfall", base.ausfallwochen),
    wochenstunden: num(params, "std", base.wochenstunden),
    anteilAbrechenbarPercent: num(params, "abr", base.anteilAbrechenbarPercent),
    betriebsausgaben: num(params, "kosten", base.betriebsausgaben),
    stundenProTag: num(params, "tag", base.stundenProTag),
    taetigkeit: oneOf(params, "taetigkeit", ["freiberufler", "gewerbe"] as Activity[], base.taetigkeit),
    hebesatzPercent: num(params, "hebesatz", base.hebesatzPercent),
    krankenversicherung: oneOf(params, "kv", ["gkv", "pkv", "ksk"] as Health[], base.krankenversicherung),
    gkvKrankengeld: bool(params, "kg", base.gkvKrankengeld),
    gkvZusatzbeitragPercent: num(params, "zusatz", base.gkvZusatzbeitragPercent),
    pkvMonat: num(params, "pkv", base.pkvMonat),
    kskEigenanteilMonat: num(params, "ksk", base.kskEigenanteilMonat),
    kinder: Math.min(5, Math.max(0, Math.round(num(params, "kinder", base.kinder)))),
    alterUnter23: bool(params, "u23", base.alterUnter23),
    rentenversicherung: oneOf(
      params,
      "rv",
      ["keine", "einkommensgerecht", "regelbeitrag"] as Pension[],
      base.rentenversicherung,
    ),
    veranlagung: oneOf(params, "veranlagung", ["einzeln", "zusammen"] as Assessment[], base.veranlagung),
    kirchensteuer: oneOf(params, "kist", ["keine", "8", "9"] as Church[], base.kirchensteuer),
    kleinunternehmer: bool(params, "ku", base.kleinunternehmer),
    ustSatz: (ust === 7 ? 0.07 : 0.19) as VatRate,
    umsatzVorjahr: num(params, "vorjahr", base.umsatzVorjahr),
    umsatzLaufend: num(params, "laufend", base.umsatzLaufend),
  };
}

export function readInputFromUrl(search: string, fallbackMode: Mode): CalculatorInput {
  return readInputFromParams(paramsFrom(search), fallbackMode);
}

export function readInputFromLocation(
  search: string,
  hash: string,
  fallbackMode: Mode,
): CalculatorInput {
  return readInputFromParams(stateParamsFromLocation(search, hash), fallbackMode);
}

export function writeInputToUrl(input: CalculatorInput): string {
  const params = new URLSearchParams();
  params.set("modus", input.mode);
  params.set("jahr", String(input.year));
  params.set("netto", String(input.wunschNettoMonat));
  params.set("satz", String(input.stundensatzNetto));
  params.set("wochen", String(input.arbeitswochen));
  params.set("urlaub", String(input.urlaubswochen));
  params.set("ausfall", String(input.ausfallwochen));
  params.set("std", String(input.wochenstunden));
  params.set("abr", String(input.anteilAbrechenbarPercent));
  params.set("kosten", String(input.betriebsausgaben));
  params.set("tag", String(input.stundenProTag));
  params.set("taetigkeit", input.taetigkeit);
  params.set("hebesatz", String(input.hebesatzPercent));
  params.set("kv", input.krankenversicherung);
  params.set("kg", input.gkvKrankengeld ? "1" : "0");
  params.set("zusatz", String(input.gkvZusatzbeitragPercent));
  params.set("pkv", String(input.pkvMonat));
  params.set("ksk", String(input.kskEigenanteilMonat));
  params.set("kinder", String(input.kinder));
  params.set("u23", input.alterUnter23 ? "1" : "0");
  params.set("rv", input.rentenversicherung);
  params.set("veranlagung", input.veranlagung);
  params.set("kist", input.kirchensteuer);
  params.set("ku", input.kleinunternehmer ? "1" : "0");
  params.set("ust", input.ustSatz === 0.07 ? "7" : "19");
  params.set("vorjahr", String(input.umsatzVorjahr));
  params.set("laufend", String(input.umsatzLaufend));
  return `#${params.toString()}`;
}

/** Old query links are rewritten to a fragment so later reloads do not resend inputs. */
export function migratedLocation(pathname: string, search: string, hash: string): string | null {
  if (!hasStateParams(search)) return null;
  const params = hasStateParams(hash) ? paramsFrom(hash) : paramsFrom(search);
  return `${pathname}#${params.toString()}`;
}
