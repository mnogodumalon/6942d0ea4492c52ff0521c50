// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Kurse {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kursname?: string;
    yoga_stil?: string;
    kursleiter_vorname?: string;
    kursleiter_nachname?: string;
    wochentag?: 'dienstag' | 'mittwoch' | 'donnerstag' | 'freitag' | 'samstag' | 'sonntag' | 'montag';
    startzeit?: string;
    dauer_minuten?: number;
    startdatum?: string; // Format: YYYY-MM-DD oder ISO String
    enddatum?: string; // Format: YYYY-MM-DD oder ISO String
    max_teilnehmer?: number;
    kursbeschreibung?: string;
  };
}

export interface Teilnehmer {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    geburtsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    email?: string;
    telefon?: string;
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
    notfallkontakt_name?: string;
    notfallkontakt_telefon?: string;
    gesundheitshinweise?: string;
  };
}

export interface Kursanmeldungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kurs?: string; // applookup -> URL zu 'Kurse' Record
    teilnehmer?: string; // applookup -> URL zu 'Teilnehmer' Record
    anmeldedatum?: string; // Format: YYYY-MM-DD oder ISO String
    zahlungsstatus?: 'offen' | 'bezahlt' | 'teilweise_bezahlt' | 'storniert';
    zahlungsmethode?: 'bar' | 'ueberweisung' | 'ec_karte' | 'paypal' | 'lastschrift';
    besondere_hinweise?: string;
  };
}

export interface Schnellanmeldung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kurs_auswahl?: string; // applookup -> URL zu 'Kurse' Record
    teilnehmer_vorname?: string;
    teilnehmer_nachname?: string;
    teilnehmer_email?: string;
    teilnehmer_telefon?: string;
    teilnehmer_geburtsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    teilnehmer_strasse?: string;
    teilnehmer_hausnummer?: string;
    teilnehmer_postleitzahl?: string;
    teilnehmer_stadt?: string;
    zahlung_status?: 'offen' | 'bezahlt';
    zahlung_methode?: 'bar' | 'ueberweisung' | 'ec_karte' | 'paypal' | 'lastschrift';
  };
}

export const APP_IDS = {
  KURSE: '6942d0b7343e979eb3d183c2',
  TEILNEHMER: '6942d0be6f60060626ee88ed',
  KURSANMELDUNGEN: '6942d0bf6ae42444a68288c6',
  SCHNELLANMELDUNG: '6942d0c04888be3c8861c84e',
} as const;

// Helper Types for creating new records
export type CreateKurse = Kurse['fields'];
export type CreateTeilnehmer = Teilnehmer['fields'];
export type CreateKursanmeldungen = Kursanmeldungen['fields'];
export type CreateSchnellanmeldung = Schnellanmeldung['fields'];