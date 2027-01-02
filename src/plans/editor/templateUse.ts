import type { Exercise, Template } from "../../shared";
import type { Reference } from "./references";

/** Welche Übungen und Startwerte in den Wochen vorkommen, nach ID. */
export type TemplateUse = {
  readonly exercises: ReadonlySet<string>;
  readonly startValues: ReadonlySet<string>;
};

export function collectUse(template: Template): TemplateUse {
  const entries = template.weeks
    .flatMap((week) => week.workouts)
    .flatMap((workout) => workout.exercises);
  const exercises = new Set(entries.map((entry) => entry.exercise));
  // Die Menge wächst beim Durchlaufen mit, so zählen auch Ersatzübungen von Ersatzübungen.
  for (const id of exercises) {
    const known = template.exercises.find((exercise) => exercise.id === id);
    for (const alternative of known?.alternatives ?? []) exercises.add(alternative);
  }
  const startValues = entries
    .flatMap((entry) => [...(entry.warmup ?? []), ...entry.sets])
    .flatMap(({ reps, weight }) => [
      reps,
      weight,
      weight?.type === "bodyweight" ? weight.added : undefined,
    ])
    .flatMap((source) =>
      typeof source === "object" && "startValue" in source ? [source.startValue] : [],
    );
  return { exercises, startValues: new Set(startValues) };
}

/** Räumt auf, was durch eine Änderung überflüssig wurde. Was schon vorher ungenutzt war, bleibt. */
export function withoutUnused(before: Template, after: Template): Template {
  const usedBefore = collectUse(before);
  const usedAfter = collectUse(after);
  return dropUnused(after, usedBefore, usedAfter);
}

function dropUnused(template: Template, before: TemplateUse, after: TemplateUse): Template {
  const kept = new Set(
    template.exercises
      .map(({ id }) => id)
      .filter((id) => after.exercises.has(id) || !before.exercises.has(id)),
  );
  // Auch ungenutzte Übungen brauchen ihre Ersatzübungen, sonst fiele das Template durch die Prüfung.
  for (const id of kept) {
    const known = template.exercises.find((exercise) => exercise.id === id);
    for (const alternative of known?.alternatives ?? []) kept.add(alternative);
  }
  return {
    ...template,
    exercises: template.exercises.filter(({ id }) => kept.has(id)),
    startValues: template.startValues.filter(
      ({ id }) => after.startValues.has(id) || !before.startValues.has(id),
    ),
  };
}

/** Nimmt eine Übung samt ihren Ersatzübungen auf. Ohne sie fiele das Template durch die Prüfung. */
export function withExercise(
  template: Template,
  exercise: Exercise,
  known: readonly Exercise[],
): Template {
  const wanted = new Map([[exercise.id, exercise]]);
  for (const entry of wanted.values()) {
    for (const id of entry.alternatives ?? []) {
      const alternative = known.find((other) => other.id === id);
      if (alternative && !wanted.has(id)) wanted.set(id, alternative);
    }
  }
  const present = new Set(template.exercises.map(({ id }) => id));
  const added = [...wanted.values()].filter(({ id }) => !present.has(id));
  return { ...template, exercises: [...template.exercises, ...added] };
}

/** Legt Startwerte an, die in den Wochen vorkommen, aber noch nicht in der Liste stehen. */
export function withStartValues(
  template: Template,
  references: readonly Reference[],
): Template {
  const { startValues } = collectUse(template);
  return addMissingStartValues(template, startValues, references);
}

function addMissingStartValues(
  template: Template,
  used: ReadonlySet<string>,
  references: readonly Reference[],
): Template {
  const present = new Set(template.startValues.map(({ id }) => id));
  const added = references
    .filter(({ id }) => used.has(id) && !present.has(id))
    .map(({ id, name }) => ({ id, name, unit: "kg" }) as const);
  return { ...template, startValues: [...template.startValues, ...added] };
}
