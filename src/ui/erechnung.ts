import affiliates from "../data/affiliates.json";
import {
  checkErechnung,
  type Empfaenger,
  type ErechnungInput,
  type LeistungJahr,
} from "../calc/erechnung";
import { formatEuro } from "./format";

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

function readForm(): ErechnungInput {
  const empfaengerRaw = selectEl("empfaenger").value;
  const empfaenger: Empfaenger =
    empfaengerRaw === "b2c" || empfaengerRaw === "ausland" ? empfaengerRaw : "b2b-inland";
  const jahr: LeistungJahr = Number(selectEl("jahr").value) === 2028 ? 2028 : 2027;
  return {
    umsatzVorjahr: Number(inputEl("vorjahr").value) || 0,
    kleinunternehmer: inputEl("ku").checked,
    empfaenger,
    betragBrutto: Number(inputEl("betrag").value) || 0,
    leistungJahr: jahr,
  };
}

function writeHash(input: ErechnungInput): void {
  const params = new URLSearchParams();
  params.set("vorjahr", String(input.umsatzVorjahr));
  params.set("ku", input.kleinunternehmer ? "1" : "0");
  params.set("empfaenger", input.empfaenger);
  params.set("betrag", String(input.betragBrutto));
  params.set("jahr", String(input.leistungJahr));
  window.history.replaceState(null, "", `${window.location.pathname}#${params.toString()}`);
}

function fillFromLocation(): void {
  if (window.location.search && !window.location.hash) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}#${window.location.search.slice(1)}`,
    );
  }
  const raw = window.location.hash || window.location.search;
  const params = new URLSearchParams(raw.replace(/^[#?]/, ""));
  if (params.has("vorjahr")) inputEl("vorjahr").value = params.get("vorjahr") || "";
  if (params.has("ku")) inputEl("ku").checked = params.get("ku") === "1";
  if (params.has("empfaenger")) selectEl("empfaenger").value = params.get("empfaenger") || "b2b-inland";
  if (params.has("betrag")) inputEl("betrag").value = params.get("betrag") || "";
  if (params.has("jahr")) selectEl("jahr").value = params.get("jahr") === "2028" ? "2028" : "2027";
}

function render(): void {
  const input = readForm();
  const result = checkErechnung(input);
  const lexware = affiliates.providers.find((provider) => provider.id === "lexware");
  const status = result.ausstellungPflicht
    ? "E-Rechnung ausstellen"
    : "Ausstellung als E-Rechnung derzeit nicht zwingend";

  $("er-result").innerHTML = `
    <p class="eyebrow">Ausstellung ${input.leistungJahr}</p>
    <p class="hero-number ${result.ausstellungPflicht ? "" : "is-alert"}">${status}</p>
    <p><strong>${result.ab}.</strong> ${result.grund}</p>
    <div class="metric-grid">
      <div><span>Empfang seit 2025</span><strong>verpflichtend</strong></div>
      <div><span>Vorjahresumsatz</span><strong>${formatEuro(input.umsatzVorjahr)}</strong></div>
      <div><span>Rechnungsbetrag brutto</span><strong>${formatEuro(input.betragBrutto)}</strong></div>
      <div><span>Leistungsjahr</span><strong>${input.leistungJahr}</strong></div>
    </div>
    <ul class="hint-list">${result.hinweise.map((hint) => `<li>${hint}</li>`).join("")}</ul>
    ${
      lexware
        ? `<section class="affiliate-box">
            <h2>E-Rechnungen erstellen und empfangen</h2>
            <p class="affiliate-disclosure">${affiliates.disclosure}</p>
            <article class="affiliate-card">
              <h3>${lexware.name}</h3>
              <p>${lexware.blurb}</p>
              <a class="btn btn-secondary" href="${lexware.url}" target="_blank" rel="sponsored noopener">${lexware.button}</a>
            </article>
          </section>`
        : ""
    }
    <p class="disclaimer">Unverbindliche Einordnung nach BMF-FAQ und §§ 14, 27 UStG sowie §§ 33, 34a UStDV. Keine Steuer- oder Rechtsberatung. B2G-Sonderregeln der E-Rechnungsverordnung und Einzelfälle prüft das Finanzamt.</p>
  `;
  writeHash(input);
}

export function startErechnungApp(): void {
  fillFromLocation();
  document.querySelectorAll<HTMLElement>("[data-er]").forEach((el) => {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });
  render();
}
