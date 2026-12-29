import { rates } from "./rates";
import type { KleinunternehmerResult } from "./types";

export function checkKleinunternehmer(
  umsatzVorjahr: number,
  umsatzLaufend: number,
): KleinunternehmerResult {
  const cfg = rates.kleinunternehmer;
  const vorjahr = Math.max(0, umsatzVorjahr);
  const laufend = Math.max(0, umsatzLaufend);
  const vorjahrOk = vorjahr <= cfg.vorjahrMax;
  const laufendOk = laufend <= cfg.laufendMax;
  const warnVorjahrAt = cfg.vorjahrMax * cfg.warnRatio;
  const warnLaufendAt = cfg.laufendMax * cfg.warnRatio;

  const hinweise = [
    "Seit 2025 ist die 100.000-€-Grenze eine harte Grenze im laufenden Jahr: Ein Überschreiten beendet die Steuerfreiheit unterjährig.",
    `Ein Verzicht auf die Kleinunternehmerregelung bindet mindestens ${cfg.verzichtJahre} Kalenderjahre (§ 19 Abs. 3 UStG).`,
    "Gründungsjahr-Sonderregeln und die EU-Kleinunternehmerregelung sind nicht abgebildet. Keine Steuerberatung.",
  ];

  return {
    moeglich: vorjahrOk && laufendOk,
    vorjahrOk,
    laufendOk,
    restVorjahr: Math.max(0, cfg.vorjahrMax - vorjahr),
    restLaufend: Math.max(0, cfg.laufendMax - laufend),
    warnungVorjahr: vorjahr >= warnVorjahrAt,
    warnungLaufend: laufend >= warnLaufendAt,
    hinweise,
  };
}
