import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const dist = resolve("dist");
const pages = [
  ["index.html", "https://freelancer-rechner.github.io/", "alle Tools im Überblick"],
  ["freelancer-stundensatz-rechner/index.html", "https://freelancer-rechner.github.io/freelancer-stundensatz-rechner/", "Mindest-Stundensatz"],
  ["netto-rechner-selbststaendige/index.html", "https://freelancer-rechner.github.io/netto-rechner-selbststaendige/", "Netto-Rechner für Selbstständige 2027"],
  ["tagessatz-rechner/index.html", "https://freelancer-rechner.github.io/tagessatz-rechner/", "Tagessatz-Rechner für Freelancer 2027"],
  ["kleinunternehmer-grenze-rechner/index.html", "https://freelancer-rechner.github.io/kleinunternehmer-grenze-rechner/", "Kleinunternehmer-Grenze Rechner 2026/2027"],
  ["krankenversicherung-rechner-selbststaendige/index.html", "https://freelancer-rechner.github.io/krankenversicherung-rechner-selbststaendige/", "Krankenversicherungs-Rechner für Selbstständige 2027"],
  ["e-rechnung-pflicht-check/index.html", "https://freelancer-rechner.github.io/e-rechnung-pflicht-check/", "E-Rechnung-Pflicht-Check 2027/2028"],
  ["impressum/index.html", "https://freelancer-rechner.github.io/impressum/", "Ahmet Düzlüoglu"],
  ["datenschutz/index.html", "https://freelancer-rechner.github.io/datenschutz/", "GitHub, Inc."],
  ["haftungsausschluss/index.html", "https://freelancer-rechner.github.io/haftungsausschluss/", "Haftungsausschluss"],
  ["404.html", "https://freelancer-rechner.github.io/404.html", "Seite nicht gefunden"],
];

const required = [".nojekyll", "robots.txt", "sitemap.xml", "404.html", "fonts/OFL-Fraunces.txt", "fonts/OFL-Manrope.txt"];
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

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

for (const file of walk(dist)) {
  if (!/\.(html|css|js)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  if (text.includes("fonts.googleapis.com") || text.includes("fonts.gstatic.com") || text.includes("apps.grok.bot")) {
    throw new Error(`${file} still references a third-party host or the old hostname`);
  }
}

const titles = new Set();
for (const [file, canonical, text] of pages) {
  const html = readFileSync(resolve(dist, file), "utf8");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  if (!title) throw new Error(`${file} missing title`);
  if (titles.has(title)) throw new Error(`duplicate title: ${title}`);
  titles.add(title);
  if (!html.includes('name="description"')) throw new Error(`${file} missing description`);
  if (!html.includes(`rel="canonical" href="${canonical}"`)) {
    throw new Error(`${file} canonical mismatch`);
  }
  if (!html.includes('content="BcVikTnRV4w9QplpKWFLDunkY5orfUlROKTrLyYwkoc"')) {
    throw new Error(`${file} missing site verification`);
  }
  if (!html.includes(text)) throw new Error(`${file} missing prerendered text: ${text}`);
  if (!file.endsWith("404.html") && html.includes("noindex")) {
    throw new Error(`${file} must not set noindex`);
  }
}

console.log("GitHub Pages export checks passed");
