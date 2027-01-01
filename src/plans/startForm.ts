import type { Plan, Weekday } from "../shared";
import { weekdayNames } from "./planCardView";
import type { ValueTexts } from "./startValueInput";

/** Was auf der Seite „Plan starten“ eingegeben ist. */
export type StartForm = {
  readonly startDate: string;
  readonly weekdays: readonly Weekday[];
  readonly texts: ValueTexts;
  /** Fehler stehen erst nach dem ersten Versuch an den Feldern. */
  readonly isChecked: boolean;
};

/** Heute nach der Uhr des Handys, z. B. „2027-01-04“. */
export function todayText(): string {
  const now = new Date();
  const [month, day] = [now.getMonth() + 1, now.getDate()].map((part) =>
    String(part).padStart(2, "0"),
  );
  return `${now.getFullYear()}-${month}-${day}`;
}

export function emptyForm(startDate: string): StartForm {
  return { startDate, weekdays: [], texts: {}, isChecked: false };
}

export function toggleWeekday(chosen: readonly Weekday[], day: Weekday): readonly Weekday[] {
  return weekdayNames
    .map(({ id }) => id)
    .filter((id) => chosen.includes(id) !== (id === day));
}

export function dateProblem({ startDate, isChecked }: StartForm): string {
  return isChecked && !startDate ? "Bitte ein Datum wählen." : "";
}

export type StartStep = "correct" | "ask" | "start";

/** Was ein Tipp auf „Plan starten“ auslöst. */
export function chooseStartStep(
  startDate: string,
  problems: readonly string[],
  running: Plan | undefined,
): StartStep {
  if (!startDate || problems.length > 0) return "correct";
  return running ? "ask" : "start";
}

export function needsCorrection({ isChecked }: StartForm, step: StartStep): boolean {
  return isChecked && step === "correct";
}
