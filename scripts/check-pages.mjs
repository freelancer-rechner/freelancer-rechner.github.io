import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const dist = resolve("dist");
const pages = [
  ["index.html", "https://freelancer-rechner.github.io/", "Freelancer-Rechner: Stundensatz, Netto"],
  ["freelancer-stundensatz-rechner/index.html", "https://freelancer-rechner.github.io/freelancer-stundensatz-rechner/", "Freelancer-Rechner: Stundensatz, Netto"],
  ["netto-rechner-selbststaendige/index.html", "https://freelancer-rechner.github.io/netto-rechner-selbststaendige/", "Netto-Rechner für Selbstständige 2027"],
  ["tagessatz-rechner/index.html", "https://freelancer-rechner.github.io/tagessatz-rechner/", "Tagessatz-Rechner für Freelancer 2027"],
  ["kleinunternehmer-grenze-rechner/index.html", "https://freelancer-rechner.github.io/kleinunternehmer-grenze-rechner/", "Kleinunternehmer-Grenze Rechner 2026/2027"],
  ["impressum/index.html", "https://freelancer-rechner.github.io/impressum/", "Ahmet Düzlüoglu"],
  ["datenschutz/index.html", "https://freelancer-rechner.github.io/datenschutz/", "Ahmet Düzlüoglu"],
  ["haftungsausschluss/index.html", "https://freelancer-rechner.github.io/haftungsausschluss/", "Haftungsausschluss"],
  ["404.html", "https://freelancer-rechner.github.io/404.html", "Seite nicht gefunden"],
];

const required = [".nojekyll", "robots.txt", "sitemap.xml", "404.html"];
for (const file of required) {
  if (!existsSync(resolve(dist, file))) {
    throw new Error(`Missing ${file} in dist`);
  }
}

const robots = readFileSync(resolve(dist, "robots.txt"), "utf8");
if (!robots.includes("Allow: /") || !robots.includes("https://freelancer-rechner.github.io/sitemap.xml")) {
  throw new Error("robots.txt is incomplete");
}

const sitemap = readFileSync(resolve(dist, "sitemap.xml"), "utf8");
for (const [, canonical] of pages) {
  if (canonical.endsWith("/404.html")) continue;
  if (!sitemap.includes(`<loc>${canonical}</loc>`)) {
    throw new Error(`sitemap missing ${canonical}`);
  }
}

for (const [file, canonical, text] of pages) {
  const html = readFileSync(resolve(dist, file), "utf8");
  if (!html.includes(`<title>`)) throw new Error(`${file} missing title`);
  if (!html.includes('name="description"')) throw new Error(`${file} missing description`);
  if (!html.includes(`rel="canonical" href="${canonical}"`)) {
    throw new Error(`${file} canonical mismatch`);
  }
  if (!html.includes(text)) throw new Error(`${file} missing prerendered text: ${text}`);
}

console.log("GitHub Pages export checks passed");
