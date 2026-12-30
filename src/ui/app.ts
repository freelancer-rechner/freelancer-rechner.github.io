import affiliates from "../data/affiliates.json";
import {
  billableHours,
  dayRate,
  forwardFromRevenue,
  grossHourly,
  reverseFromTargetNet,
  revenueFromHourlyRate,
} from "../calc/calculator";
import { checkKleinunternehmer } from "../calc/kleinunternehmer";
import { rates } from "../calc/rates";
import type { CalculatorInput, ForwardResult, Mode, ReverseResult } from "../calc/types";
import { renderDonut } from "./chart";
import {
  formatEuro,
  formatHours,
  formatNumber,
  formatRate,
} from "./format";
import {
  migratedLocation,
  modeFromPath,
  readInputFromLocation,
  writeInputToUrl,
} from "./url";

type Provider = (typeof affiliates.providers)[number];

const PAGE_MODE: Mode =
  modeFromPath(window.location.pathname) ??
  ((document.body.dataset.mode as Mode | undefined) || "stundensatz");

const migrated = migratedLocation(
  window.location.pathname,
  window.location.search,
  window.location.hash,
);
if (migrated) {
  window.history.replaceState(null, "", migrated);
}

let state = readInputFromLocation(
  window.location.search,
  window.location.hash,
  PAGE_MODE,
);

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

function setHidden(id: string, hidden: boolean): void {
  $(id).hidden = hidden;
}

function syncPair(rangeId: string, numberId: string, value: number): void {
  inputEl(rangeId).value = String(value);
  inputEl(numberId).value = String(value);
}

function fillForm(input: CalculatorInput): void {
  selectEl("year").value = String(input.year);
  syncPair("wunsch-range", "wunsch", input.wunschNettoMonat);
  syncPair("satz-range", "satz", input.stundensatzNetto);
  inputEl("wochen").value = String(input.arbeitswochen);
  inputEl("urlaub").value = String(input.urlaubswochen);
  inputEl("ausfall").value = String(input.ausfallwochen);
  inputEl("std").value = String(input.wochenstunden);
  syncPair("abr-range", "abr", input.anteilAbrechenbarPercent);
  syncPair("kosten-range", "kosten", input.betriebsausgaben);
  inputEl("tagstunden").value = String(input.stundenProTag);
  selectEl("taetigkeit").value = input.taetigkeit;
  inputEl("hebesatz").value = String(input.hebesatzPercent);
  selectEl("kv").value = input.krankenversicherung;
  inputEl("kg").checked = input.gkvKrankengeld;
  inputEl("zusatz").value = String(input.gkvZusatzbeitragPercent);
  inputEl("pkv").value = String(input.pkvMonat || "");
  inputEl("ksk").value = String(input.kskEigenanteilMonat || "");
  selectEl("kinder").value = String(input.kinder);
  inputEl("u23").checked = input.alterUnter23;
  selectEl("rv").value = input.rentenversicherung;
  selectEl("veranlagung").value = input.veranlagung;
  selectEl("kist").value = input.kirchensteuer;
  inputEl("ku").checked = input.kleinunternehmer;
  selectEl("ust").value = input.ustSatz === 0.07 ? "7" : "19";
  inputEl("vorjahr").value = String(input.umsatzVorjahr || "");
  inputEl("laufend").value = String(input.umsatzLaufend || "");
}

function readForm(): CalculatorInput {
  const year = Number(selectEl("year").value) === 2026 ? 2026 : 2027;
  return {
    ...state,
    year,
    wunschNettoMonat: Number(inputEl("wunsch").value) || 0,
    stundensatzNetto: Number(inputEl("satz").value) || 0,
    arbeitswochen: Number(inputEl("wochen").value) || 0,
    urlaubswochen: Number(inputEl("urlaub").value) || 0,
    ausfallwochen: Number(inputEl("ausfall").value) || 0,
    wochenstunden: Number(inputEl("std").value) || 0,
    anteilAbrechenbarPercent: Number(inputEl("abr").value) || 0,
    betriebsausgaben: Number(inputEl("kosten").value) || 0,
    stundenProTag: Number(inputEl("tagstunden").value) || 8,
    taetigkeit: selectEl("taetigkeit").value === "gewerbe" ? "gewerbe" : "freiberufler",
    hebesatzPercent: Number(inputEl("hebesatz").value) || 0,
    krankenversicherung:
      selectEl("kv").value === "pkv" || selectEl("kv").value === "ksk"
        ? (selectEl("kv").value as "pkv" | "ksk")
        : "gkv",
    gkvKrankengeld: inputEl("kg").checked,
    gkvZusatzbeitragPercent: Number(inputEl("zusatz").value) || 0,
    pkvMonat: Number(inputEl("pkv").value) || 0,
    kskEigenanteilMonat: Number(inputEl("ksk").value) || 0,
    kinder: Number(selectEl("kinder").value) || 0,
    alterUnter23: inputEl("u23").checked,
    rentenversicherung:
      selectEl("rv").value === "einkommensgerecht" || selectEl("rv").value === "regelbeitrag"
        ? (selectEl("rv").value as "einkommensgerecht" | "regelbeitrag")
        : "keine",
    veranlagung: selectEl("veranlagung").value === "zusammen" ? "zusammen" : "einzeln",
    kirchensteuer:
      selectEl("kist").value === "8" || selectEl("kist").value === "9"
        ? (selectEl("kist").value as "8" | "9")
        : "keine",
    kleinunternehmer: inputEl("ku").checked,
    ustSatz: selectEl("ust").value === "7" ? 0.07 : 0.19,
    umsatzVorjahr: Number(inputEl("vorjahr").value) || 0,
    umsatzLaufend: Number(inputEl("laufend").value) || 0,
  };
}

function updateVisibility(input: CalculatorInput): void {
  const kuMode = input.mode === "kleinunternehmer";
  setHidden("fields-calc", kuMode);
  setHidden("fields-ku", !kuMode);
  setHidden("goal-netto", input.mode !== "stundensatz");
  setHidden("goal-satz", input.mode !== "netto");
  setHidden("hebesatz-field", input.taetigkeit !== "gewerbe");
  setHidden("gkv-fields", input.krankenversicherung !== "gkv");
  setHidden("pkv-fields", input.krankenversicherung !== "pkv");
  setHidden("ksk-fields", input.krankenversicherung !== "ksk");
  setHidden("rv-field", input.krankenversicherung === "ksk");
  setHidden("ust-field", input.kleinunternehmer);

  document.querySelectorAll<HTMLButtonElement>("button.tab[data-mode]").forEach((tab) => {
    const active = tab.dataset.mode === input.mode;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
}

function affiliateCards(placement: Provider["placement"]): string {
  return affiliates.providers
    .filter((provider) => provider.placement === placement)
    .sort((a, b) => a.position - b.position)
    .map(
      (provider) => `
        <article class="affiliate-card">
          <h3>${provider.name}</h3>
          <p>${provider.blurb}</p>
          <a class="btn btn-secondary" href="${provider.url}" target="_blank" rel="sponsored noopener">${provider.button}</a>
        </article>
      `,
    )
    .join("");
}

function disclosure(): string {
  return `<p class="affiliate-disclosure">${affiliates.disclosure}</p>`;
}

function breakdownRows(result: ForwardResult, input: CalculatorInput): string {
  const kvLabel =
    input.krankenversicherung === "pkv"
      ? "PKV (KV + PV)"
      : input.krankenversicherung === "ksk"
        ? "KSK-Eigenanteil (KV/PV/RV)"
        : "Krankenversicherung";
  const rows: [string, number][] = [
    ["Gewinn", result.gewinn],
    [kvLabel, result.social.kv],
  ];
  if (input.krankenversicherung === "gkv") rows.push(["Pflegeversicherung", result.social.pv]);
  if (input.krankenversicherung !== "ksk") rows.push(["Rentenversicherung", result.social.rv]);
  rows.push(
    ["Einkommensteuer", result.tax.estNachAnrechnung],
    ["Solidaritätszuschlag", result.tax.soli],
    ["Kirchensteuer", result.tax.kist],
  );
  if (input.taetigkeit === "gewerbe") {
    rows.push(["Gewerbesteuer", result.tax.gewerbesteuer]);
    rows.push(["GewSt-Anrechnung auf ESt", result.tax.anrechnung]);
  }
  rows.push(["Netto", result.nettoJahr]);

  return rows
    .map(
      ([label, value]) =>
        `<tr><th scope="row">${label}</th><td>${formatEuro(value)}</td></tr>`,
    )
    .join("");
}

function hints(result: ForwardResult): string {
  if (!result.social.hinweise.length) return "";
  return `<ul class="hint-list">${result.social.hinweise.map((hint) => `<li>${hint}</li>`).join("")}</ul>`;
}

function disclaimer(year: number): string {
  const extra = year === 2027 ? ` ${rates.disclaimerYearNote2027}` : "";
  return `Unverbindliche Schätzung auf Basis der gesetzlichen Werte für ${year}. Keine Steuer- oder Rechtsberatung. Vereinfachungen: Bemessung der Krankenversicherung nach Gewinn, keine individuellen Freibeträge (z. B. Kinderfreibetrag), keine weiteren Einkünfte. Stand: ${rates.standLabel}.${extra}`;
}

function renderCalcResult(
  input: CalculatorInput,
  result: ForwardResult,
  reverse: ReverseResult | null,
): void {
  const hours = billableHours(input);
  const focusTagessatz = document.body.dataset.focus === "tagessatz";
  const hourly = reverse ? reverse.stundensatzNetto : input.stundensatzNetto;
  const daily = reverse ? reverse.tagessatz : dayRate(hourly, input);
  const gross = reverse ? reverse.stundensatzBrutto : grossHourly(hourly, input);
  const primaryLabel =
    input.mode === "netto"
      ? "Netto pro Monat"
      : focusTagessatz
        ? "Empfohlener Mindest-Tagessatz"
        : "Empfohlener Mindest-Stundensatz netto";
  const primaryValue =
    input.mode === "netto"
      ? formatEuro(result.nettoMonat)
      : focusTagessatz
        ? formatRate(daily)
        : formatRate(hourly);

  const unreachable =
    reverse && !reverse.reachable
      ? `<p class="warn">Das Wunsch-Netto ist mit den aktuellen Annahmen selbst bei 2.000.000 € Umsatz nicht erreichbar.</p>`
      : "";
  const hoursWarn =
    hours <= 0
      ? `<p class="warn">Es bleiben keine abrechenbaren Stunden. Prüfe Arbeits-, Urlaubs- und Ausfallwochen.</p>`
      : "";

  $("result-panel").innerHTML = `
    ${unreachable}${hoursWarn}
    <p class="eyebrow">${primaryLabel}</p>
    <p class="hero-number">${hours > 0 ? primaryValue : "–"}</p>
    <div class="metric-grid">
      <div><span>Tagessatz (${formatNumber(input.stundenProTag)} h)</span><strong>${hours > 0 ? formatRate(daily) : "–"}</strong></div>
      <div><span>Stundensatz netto</span><strong>${hours > 0 ? formatRate(hourly) : "–"}</strong></div>
      <div><span>Stundensatz brutto</span><strong>${gross === null ? "ohne USt (KU)" : hours > 0 ? formatRate(gross) : "–"}</strong></div>
      <div><span>Jahresumsatz netto</span><strong>${formatEuro(result.umsatz)}</strong></div>
      <div><span>Gewinn</span><strong>${formatEuro(result.gewinn)}</strong></div>
      <div><span>Netto / Monat</span><strong>${formatEuro(result.nettoMonat)}</strong></div>
      <div><span>Netto / Jahr</span><strong>${formatEuro(result.nettoJahr)}</strong></div>
      <div><span>Abrechenbare Stunden</span><strong>${formatHours(hours)}</strong></div>
    </div>
    <h2>Aufschlüsselung</h2>
    <table class="breakdown">
      <tbody>${breakdownRows(result, input)}</tbody>
    </table>
    <h2>Wohin geht dein Umsatz?</h2>
    ${renderDonut([
      { label: "Netto", value: Math.max(0, result.nettoJahr), color: "#0c6b5c" },
      { label: "Steuern", value: Math.max(0, result.steuernSumme), color: "#b0893e" },
      { label: "Sozialversicherung", value: Math.max(0, result.svSumme), color: "#3d5a80" },
      { label: "Kosten", value: Math.max(0, input.betriebsausgaben), color: "#b7b1a6" },
    ])}
    ${hints(result)}
    <section class="reserve-block">
      <div>
        <p class="eyebrow">Monatliche Rücklage</p>
        <p class="reserve-number">${formatEuro(result.ruecklageMonat)}</p>
        <p class="muted">für Einkommensteuer (inkl. Soli/KiSt) und Sozialversicherung</p>
      </div>
      <aside class="affiliate-box">
        <h2>Geschäftskonto mit Unterkonto für Steuerrücklagen</h2>
        ${disclosure()}
        <div class="affiliate-grid">${affiliateCards("reserve")}</div>
      </aside>
    </section>
    <section class="affiliate-box">
      <h2>Nächster Schritt: Rücklagen &amp; Buchhaltung im Griff behalten</h2>
      ${disclosure()}
      <div class="affiliate-grid">${affiliateCards("result")}</div>
    </section>
    <p class="disclaimer">${disclaimer(input.year)}</p>
    <div class="result-actions">
      <button type="button" class="btn" id="copy-result">Ergebnis kopieren</button>
      <button type="button" class="btn btn-secondary" id="copy-link">Teilbaren Link kopieren</button>
    </div>
  `;

  $("mobile-summary").innerHTML = `<span>${primaryLabel}</span><strong>${hours > 0 ? primaryValue : "–"}</strong>`;
  bindResultActions(input, result, reverse);
}

function renderKuResult(input: CalculatorInput): void {
  const check = checkKleinunternehmer(input.umsatzVorjahr, input.umsatzLaufend);
  const status = check.moeglich
    ? "Kleinunternehmerregelung möglich"
    : "Kleinunternehmerregelung nicht möglich";
  const warnings = [
    !check.vorjahrOk
      ? "Der Vorjahresumsatz liegt über 25.000 €. Die Kleinunternehmerregelung ist damit nicht möglich."
      : check.warnungVorjahr
        ? "Der Vorjahresumsatz liegt bei mindestens 80 % der 25.000-€-Grenze."
        : "",
    !check.laufendOk
      ? "Die 100.000-€-Grenze im laufenden Jahr ist überschritten. Die Steuerfreiheit endet unterjährig."
      : check.warnungLaufend
        ? "Der laufende Umsatz liegt bei mindestens 80 % der 100.000-€-Grenze."
        : "",
  ]
    .filter(Boolean)
    .map((text) => `<p class="warn">${text}</p>`)
    .join("");

  $("result-panel").innerHTML = `
    <p class="eyebrow">Kleinunternehmer-Check ${input.year}</p>
    <p class="hero-number ${check.moeglich ? "" : "is-alert"}">${status}</p>
    ${warnings}
    <div class="metric-grid">
      <div><span>Umsatz Vorjahr</span><strong>${formatEuro(input.umsatzVorjahr)}</strong></div>
      <div><span>Rest bis 25.000 €</span><strong>${formatEuro(check.restVorjahr)}</strong></div>
      <div><span>Umsatz laufendes Jahr</span><strong>${formatEuro(input.umsatzLaufend)}</strong></div>
      <div><span>Rest bis 100.000 €</span><strong>${formatEuro(check.restLaufend)}</strong></div>
    </div>
    <ul class="hint-list">${check.hinweise.map((hint) => `<li>${hint}</li>`).join("")}</ul>
    <section class="affiliate-box">
      <h2>Rechnungen ohne USt korrekt erstellen</h2>
      ${disclosure()}
      <div class="affiliate-grid">${affiliateCards("result")}</div>
    </section>
    <p class="disclaimer">${disclaimer(input.year)}</p>
    <div class="result-actions">
      <button type="button" class="btn" id="copy-result">Ergebnis kopieren</button>
      <button type="button" class="btn btn-secondary" id="copy-link">Teilbaren Link kopieren</button>
    </div>
  `;
  $("mobile-summary").innerHTML = `<span>Kleinunternehmer-Check</span><strong>${check.moeglich ? "möglich" : "nicht möglich"}</strong>`;
  bindResultActions(input, null, null);
}

function resultText(
  input: CalculatorInput,
  result: ForwardResult | null,
  reverse: ReverseResult | null,
): string {
  if (input.mode === "kleinunternehmer") {
    const check = checkKleinunternehmer(input.umsatzVorjahr, input.umsatzLaufend);
    return [
      `Kleinunternehmer-Check ${input.year}`,
      check.moeglich ? "Status: möglich" : "Status: nicht möglich",
      `Vorjahr: ${formatEuro(input.umsatzVorjahr)} (Rest ${formatEuro(check.restVorjahr)})`,
      `Laufendes Jahr: ${formatEuro(input.umsatzLaufend)} (Rest ${formatEuro(check.restLaufend)})`,
      disclaimer(input.year),
    ].join("\n");
  }
  if (!result) return "";
  const hourly = reverse ? reverse.stundensatzNetto : input.stundensatzNetto;
  return [
    `Freelancer-Rechner ${input.year}`,
    `Stundensatz netto: ${formatRate(hourly)}`,
    `Tagessatz: ${formatRate(reverse ? reverse.tagessatz : dayRate(hourly, input))}`,
    `Jahresumsatz netto: ${formatEuro(result.umsatz)}`,
    `Gewinn: ${formatEuro(result.gewinn)}`,
    `Netto/Jahr: ${formatEuro(result.nettoJahr)}`,
    `Netto/Monat: ${formatEuro(result.nettoMonat)}`,
    `Rücklage/Monat: ${formatEuro(result.ruecklageMonat)}`,
    `Abrechenbare Stunden: ${formatHours(result.stunden)}`,
    disclaimer(input.year),
  ].join("\n");
}

async function copyText(text: string, button: HTMLButtonElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    const original = button.textContent;
    button.textContent = "Kopiert";
    window.setTimeout(() => {
      button.textContent = original;
    }, 1600);
  } catch {
    button.textContent = "Kopieren fehlgeschlagen";
  }
}

function bindResultActions(
  input: CalculatorInput,
  result: ForwardResult | null,
  reverse: ReverseResult | null,
): void {
  const copyResult = document.getElementById("copy-result") as HTMLButtonElement | null;
  const copyLink = document.getElementById("copy-link") as HTMLButtonElement | null;
  copyResult?.addEventListener("click", () => {
    void copyText(resultText(input, result, reverse), copyResult);
  });
  copyLink?.addEventListener("click", () => {
    const url = `${window.location.origin}${window.location.pathname}${writeInputToUrl(input)}`;
    void copyText(url, copyLink);
  });
}

function calculate(): void {
  state = readForm();
  updateVisibility(state);
  const hash = writeInputToUrl(state);
  window.history.replaceState(null, "", `${window.location.pathname}${hash}`);

  if (state.mode === "kleinunternehmer") {
    renderKuResult(state);
    return;
  }

  if (state.mode === "stundensatz") {
    const reverse = reverseFromTargetNet(state);
    renderCalcResult(state, reverse, reverse);
    return;
  }

  const umsatz = revenueFromHourlyRate(state);
  const forward = forwardFromRevenue(umsatz, state);
  renderCalcResult(state, forward, null);
}

function bindPair(rangeId: string, numberId: string): void {
  const range = inputEl(rangeId);
  const number = inputEl(numberId);
  range.addEventListener("input", () => {
    number.value = range.value;
    calculate();
  });
  number.addEventListener("input", () => {
    range.value = number.value;
    calculate();
  });
}

export function startApp(): void {
  fillForm(state);
  bindPair("wunsch-range", "wunsch");
  bindPair("satz-range", "satz");
  bindPair("abr-range", "abr");
  bindPair("kosten-range", "kosten");

  document.querySelectorAll<HTMLElement>("[data-calc]").forEach((el) => {
    el.addEventListener("input", calculate);
    el.addEventListener("change", calculate);
  });

  document.querySelectorAll<HTMLButtonElement>("button.tab[data-mode]").forEach((tab) => {
    tab.addEventListener("click", () => {
      state = { ...readForm(), mode: tab.dataset.mode as Mode };
      document.body.dataset.mode = state.mode;
      fillForm(state);
      calculate();
    });
  });

  $("footer-affiliate").textContent = affiliates.footer;
  calculate();
}
