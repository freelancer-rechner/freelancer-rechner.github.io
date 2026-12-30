export type Empfaenger = "b2b-inland" | "b2c" | "ausland";
export type LeistungJahr = 2027 | 2028;

export interface ErechnungInput {
  umsatzVorjahr: number;
  kleinunternehmer: boolean;
  empfaenger: Empfaenger;
  betragBrutto: number;
  leistungJahr: LeistungJahr;
}

export interface ErechnungResult {
  empfangSeit2025: true;
  ausstellungPflicht: boolean;
  ab: string;
  grund: string;
  hinweise: string[];
}

export const ERECHNUNG_SCHWELLE = 800_000;
export const KLEINBETRAG = 250;

export function checkErechnung(input: ErechnungInput): ErechnungResult {
  const hinweise = [
    "Seit dem 1. Januar 2025 müssen inländische Unternehmen E-Rechnungen empfangen können. Ein E-Mail-Postfach reicht. Ausnahmen gibt es dafür nicht, auch nicht für Kleinunternehmer.",
    "Eine E-Rechnung ist ein strukturiertes elektronisches Format nach § 14 Abs. 1 UStG, zum Beispiel XRechnung oder ZUGFeRD ab Version 2.0.1. Ein einfaches PDF ist eine sonstige Rechnung.",
  ];

  if (input.empfaenger === "b2c") {
    return {
      empfangSeit2025: true,
      ausstellungPflicht: false,
      ab: "keine Ausstellungspflicht",
      grund:
        "Rechnungen an Endverbraucher (B2C) fallen nicht unter die Pflicht zur E-Rechnung. Eine Rechnung ist dort umsatzsteuerlich regelmäßig freiwillig.",
      hinweise,
    };
  }

  if (input.empfaenger === "ausland") {
    return {
      empfangSeit2025: true,
      ausstellungPflicht: false,
      ab: "keine inländische B2B-Pflicht",
      grund:
        "Die Pflicht zur E-Rechnung gilt für Umsätze zwischen inländischen Unternehmen. Bei einem ausländischen Kunden ohne inländische Betriebsstätte greift diese Ausstellungspflicht nicht. Hat der Kunde Sitz, Geschäftsleitung oder eine am Umsatz beteiligte Betriebsstätte in Deutschland, kann er inländisch sein.",
      hinweise,
    };
  }

  if (input.kleinunternehmer) {
    return {
      empfangSeit2025: true,
      ausstellungPflicht: false,
      ab: "Ausnahme Kleinunternehmer",
      grund:
        "Kleinunternehmer müssen für ihre nach § 19 UStG steuerfreien Umsätze keine E-Rechnung ausstellen (§ 34a UStDV). Empfangen müssen sie E-Rechnungen trotzdem.",
      hinweise,
    };
  }

  if (input.betragBrutto > 0 && input.betragBrutto <= KLEINBETRAG) {
    return {
      empfangSeit2025: true,
      ausstellungPflicht: false,
      ab: "Kleinbetrag bis 250 €",
      grund:
        "Rechnungen bis 250 € Bruttobetrag sind Kleinbetragsrechnungen (§ 33 UStDV) und müssen nicht als E-Rechnung ausgestellt werden.",
      hinweise,
    };
  }

  if (input.leistungJahr >= 2028) {
    return {
      empfangSeit2025: true,
      ausstellungPflicht: true,
      ab: "1. Januar 2028",
      grund:
        "Für Umsätze ab dem 1. Januar 2028 ist die E-Rechnung zwischen inländischen Unternehmen verpflichtend. Die Übergangsfrist endet mit Ablauf des Jahres 2027.",
      hinweise,
    };
  }

  if (input.umsatzVorjahr <= ERECHNUNG_SCHWELLE) {
    return {
      empfangSeit2025: true,
      ausstellungPflicht: false,
      ab: "Übergang bis 31. Dezember 2027",
      grund:
        "Für einen im Jahr 2027 ausgeführten Umsatz darf noch eine Papierrechnung oder, mit Zustimmung des Empfängers, ein anderes elektronisches Format verwendet werden, wenn der Gesamtumsatz im Vorjahr nicht mehr als 800.000 € betragen hat (§ 27 Abs. 38 Nr. 2 UStG). Ab 2028 gilt die Pflicht.",
      hinweise,
    };
  }

  return {
    empfangSeit2025: true,
    ausstellungPflicht: true,
    ab: "1. Januar 2027",
    grund:
      "Liegt der Vorjahresumsatz über 800.000 €, müssen für im Jahr 2027 ausgeführte Umsätze zwischen inländischen Unternehmen E-Rechnungen ausgestellt werden, sofern keine dauerhafte Ausnahme greift.",
    hinweise,
  };
}
