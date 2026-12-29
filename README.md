# Freelancer-Rechner 2027

Live: https://freelancer-rechner.github.io/

Deutscher Rechner für Stundensatz, Netto und Kleinunternehmer-Check. Die Berechnung läuft vollständig im Browser.

## Entwicklung

```bash
npm install
npm test
npm run dev
npm run build
```

## Parameter pflegen

- Steuer- und Sozialversicherungswerte: `src/data/rates.json`
- Affiliate-Empfehlungen: `src/data/affiliates.json`

Echte Partnerlinks ersetzt du mit einer Zeile pro Anbieter: das Feld `url` in `affiliates.json`. Bis dahin zeigen die Buttons auf die geprüften Anbieter-Startseiten ohne Tracking.

## Seiten

- `/freelancer-stundensatz-rechner/`
- `/netto-rechner-selbststaendige/`
- `/tagessatz-rechner/`
- `/kleinunternehmer-grenze-rechner/`
- `/impressum/`, `/datenschutz/`, `/haftungsausschluss/`
