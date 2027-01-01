import type { Template } from "./template";

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

/** Ein gestarteter Plan. Gewichte stehen nicht darin, sie werden immer neu berechnet. */
export type Plan = {
  readonly id: string;
  /** Eigene Kopie, mit den Übungen, wie sie beim Start in der App standen. */
  readonly template: Template;
  /** Tag ohne Uhrzeit, z. B. „2027-01-04“. */
  readonly startDate: string;
  /** Nur zur Orientierung, darf leer sein. */
  readonly weekdays: readonly Weekday[];
  /** Alle Fassungen der Startwerte, die geltende zuletzt. */
  readonly startValues: readonly StartValueVersion[];
  /** Fehlt, solange der Plan läuft. */
  readonly endedAt?: string;
};

export type StartValueVersion = {
  readonly savedAt: string;
  /** Nach ID. Was erst im Training gefunden wird, fehlt. */
  readonly values: Readonly<Record<string, number>>;
};
