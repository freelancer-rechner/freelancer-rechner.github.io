import { krankenversicherungBeitrag, type KvInput } from "../calc/krankenversicherung";
import { yearRates } from "../calc/rates";
import type { Year } from "../calc/types";
import { formatEuro, formatPercent } from "./format";

function $(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el;
}

function inputEl(id: string): HTMLInputElement {
  return $(id) as HTMLInputElement;
}

function selectEl(id: string): HTMLSelectElement {
  return $(id) as HTMLSelectElement;
}

function readForm(): KvInput {
  const year: Year = Number(selectEl("year").value) === 2026 ? 2026 : 2027;
  return {
    year,
    gewinnMonat: Number(inputEl("gewinn").value) || 0,
    krankengeld: inputEl("kg").checked,
    zusatzbeitragPercent: Number(inputEl("zusatz").value) || 0,
    kinder: Number(selectEl("kinder").value) || 0,
    alterUnter23: inputEl("u23").checked,
  };
}

function writeHash(input: KvInput): void {
  const params = new URLSearchParams();
  params.set("jahr", String(input.year));
  params.set("gewinn", String(input.gewinnMonat));
  params.set("kg", input.krankengeld ? "1" : "0");
  params.set("zusatz", String(input.zusatzbeitragPercent));
  params.set("kinder", String(input.kinder));
  params.set("u23", input.alterUnter23 ? "1" : "0");
  window.history.replaceState(null, "", `${window.location.pathname}#${params.toString()}`);
}

function fillFromLocation(): void {
  const raw = window.location.hash || window.location.search;
  if (window.location.search && !window.location.hash) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}#${window.location.search.slice(1)}`,
    );
  }
  const params = new URLSearchParams(raw.replace(/^[#?]/, ""));
  if (params.has("jahr")) selectEl("year").value = params.get("jahr") === "2026" ? "2026" : "2027";
  if (params.has("gewinn")) inputEl("gewinn").value = params.get("gewinn") || "3000";
  if (params.has("kg")) inputEl("kg").checked = params.get("kg") !== "0";
  if (params.has("zusatz")) inputEl("zusatz").value = params.get("zusatz") || "2.9";
  if (params.has("kinder")) selectEl("kinder").value = params.get("kinder") || "1";
  if (params.has("u23")) inputEl("u23").checked = params.get("u23") === "1";
}

function render(): void {
  const input = readForm();
  const result = krankenversicherungBeitrag(input);
  const year = yearRates(input.year);
  const lage = result.mindestbemessung
    ? `Mindestbemessungsgrundlage: ${formatEuro(year.gkvMindestMonat)} im Monat`
    : result.bemessungsgrenze
      ? `Beitragsbemessungsgrenze: ${formatEuro(year.bbgKvMonat)} im Monat`
      : "Bemessung nach dem eingegebenen Monatsgewinn";

  $("kv-result").innerHTML = `
    <p class="eyebrow">Beitrag ${input.year}</p>
    <p class="hero-number">${formatEuro(result.summeMonat)}</p>
    <p class="muted">pro Monat für Kranken- und Pflegeversicherung</p>
    <div class="metric-grid">
      <div><span>Bemessungsgrundlage</span><strong>${formatEuro(result.bemessungMonat)}</strong></div>
      <div><span>Krankenversicherung</span><strong>${formatEuro(result.kvMonat)}</strong></div>
      <div><span>Pflegeversicherung</span><strong>${formatEuro(result.pvMonat)}</strong></div>
      <div><span>Summe pro Jahr</span><strong>${formatEuro(result.summeJahr)}</strong></div>
      <div><span>KV-Satz inkl. Zusatzbeitrag</span><strong>${formatPercent(result.kvSatz * 100)}</strong></div>
      <div><span>PV-Satz</span><strong>${formatPercent(result.pvSatz * 100)}</strong></div>
      <div><span>KV pro Jahr</span><strong>${formatEuro(result.kvJahr)}</strong></div>
      <div><span>PV pro Jahr</span><strong>${formatEuro(result.pvJahr)}</strong></div>
    </div>
    <p>${lage}.</p>
    <p class="disclaimer">Unverbindliche Schätzung für freiwillig GKV-versicherte Selbstständige. Keine Steuer-, Rechts- oder Sozialversicherungsberatung. Weitere beitragspflichtige Einnahmen, der Einkommensteuerbescheid und kassenindividuelle Besonderheiten sind nicht abgebildet. PKV-Beiträge werden nicht geschätzt.</p>
  `;
  writeHash(input);
}

export function startKvApp(): void {
  fillFromLocation();
  document.querySelectorAll<HTMLElement>("[data-kv]").forEach((el) => {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });
  render();
}
