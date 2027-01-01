import type { AppContent, Exercise, Template } from "../shared";
import type { ImportState } from "./importState";
import type { Issue } from "./issue";

/** Übungen der Datei, soweit sie fehlerfrei ist. */
export function readExercises(state: ImportState): readonly Exercise[] {
  return state.reading?.kind === "valid" ? state.reading.template.exercises : [];
}

/** Ergebnis der Prüfung. Nur ohne Fehler gibt es ein Template. */
export type ImportOutcome = {
  readonly title: string;
  readonly message: string;
  readonly issues: readonly Issue[];
  readonly template: Template | undefined;
};

export function importOutcome(state: ImportState, conflicts: readonly Issue[]): ImportOutcome {
  const { reading } = state;
  const failed = { title: "Import nicht möglich", issues: [], template: undefined };
  if (!reading) return { ...failed, title: "Template importieren", message: "Wähle eine Datei." };
  if (reading.kind === "notTemplate") {
    return { ...failed, message: "Diese Datei ist kein Template. Es wurde nichts gespeichert." };
  }
  if (reading.kind === "tooNew") {
    return {
      ...failed,
      message:
        "Das Template braucht eine neuere App-Version. Schließe die App ganz und öffne sie neu. " +
        "Es wurde nichts gespeichert.",
    };
  }
  const issues = reading.kind === "invalid" ? reading.issues : conflicts;
  if (reading.kind === "valid" && issues.length === 0) {
    const { template } = reading;
    return { title: template.name, message: "Die Datei ist in Ordnung.", issues, template };
  }
  const longestList = 50;
  const more = issues.length - longestList;
  const count = issues.length === 1 ? "einen Fehler" : `${issues.length} Fehler`;
  const hint = more > 0 ? ` Die ersten ${longestList} stehen hier.` : "";
  return {
    ...failed,
    message: `Die Datei hat ${count}. Es wurde nichts gespeichert.${hint}`,
    issues: issues.slice(0, longestList),
  };
}

export type WorkoutSummary = { readonly title: string; readonly exercises: string };

export type ImportPreviewView = {
  readonly description: string;
  readonly size: string;
  readonly workouts: readonly WorkoutSummary[];
  readonly newExercises: string;
  /** Leer, wenn alle bekannten Übungen in der Datei gleich sind. */
  readonly keptExercises: string;
  readonly startValues: string;
  readonly isReplacing: boolean;
};

export function importPreview(
  template: Template | undefined,
  content: AppContent,
): ImportPreviewView | undefined {
  if (!template) return undefined;
  const known = new Map(content.exercises.map((exercise) => [exercise.id, exercise]));
  const names = new Map(
    [...template.exercises, ...content.exercises].map(({ id, name }) => [id, name]),
  );
  const added = template.exercises.filter((exercise) => !known.has(exercise.id)).length;
  const kept = template.exercises
    .filter((exercise) => {
      const other = known.get(exercise.id);
      return (
        other !== undefined &&
        (["name", "link", "weightStep", "alternatives"] as const).some(
          (key) => JSON.stringify(other[key]) !== JSON.stringify(exercise[key]),
        )
      );
    })
    .map((exercise) => names.get(exercise.id));
  const weeks = template.weeks.length;
  const counts = template.weeks.map((week) => week.workouts.length);
  const [fewest, most] = [Math.min(...counts), Math.max(...counts)];
  const perWeek = fewest === most ? `${most}` : `${fewest} bis ${most}`;
  const units = { kg: "kg", reps: "Wiederholungen" } as const;
  return {
    description: template.description,
    size:
      `${weeks} ${weeks === 1 ? "Woche" : "Wochen"}, ` +
      `${perWeek} ${most === 1 ? "Training" : "Trainings"} pro Woche`,
    workouts: (template.weeks[0]?.workouts ?? []).map((workout) => ({
      title: workout.name,
      exercises: workout.exercises.map((entry) => names.get(entry.exercise)).join(", "),
    })),
    newExercises:
      added === 0
        ? "Alle Übungen sind schon bekannt."
        : `${added} ${added === 1 ? "neue Übung" : "neue Übungen"}`,
    keptExercises:
      kept.length === 0
        ? ""
        : `In der Datei anders, in der App unverändert: ${kept.join(", ")}`,
    startValues:
      template.startValues
        .map(({ name, unit, later }) => `${name} (${units[unit]}${later ? ", später" : ""})`)
        .join(", ") || "Keine",
    isReplacing: content.templates.some((entry) => entry.id === template.id),
  };
}
