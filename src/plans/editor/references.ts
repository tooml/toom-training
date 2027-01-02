import type { Exercise, Template } from "../../shared";

/** Ein 1RM, auf das sich Prozentwerte beziehen. Es wird erst beim Nutzen zum Startwert. */
export type Reference = { readonly id: string; readonly name: string };

/**
 * Das 1RM einer Übung. Importierte Templates benennen es frei, deshalb zählt zuerst, was die Übung
 * schon nutzt, dann ID und Name.
 */
export function ownReference(template: Template, { id, name }: Exercise): Reference {
  const used = template.weeks
    .flatMap((week) => week.workouts)
    .flatMap((workout) => workout.exercises)
    .filter((entry) => entry.exercise === id)
    .flatMap((entry) => [...entry.sets, ...(entry.warmup ?? [])])
    .flatMap(({ weight }) => (weight?.type === "percent" ? [weight.startValue] : []));
  const own: Reference = { id: `${id}-1rm`, name: `${name} 1RM` };
  const inKg = template.startValues.filter(({ unit }) => unit === "kg");
  return (
    inKg.find((entry) => entry.id === used[0]) ??
    inKg.find((entry) => entry.id === own.id) ??
    inKg.find((entry) => entry.name === own.name) ??
    own
  );
}

/** Das eigene 1RM zuerst, dann die des Templates, dann die aller anderen Übungen mit Gewicht. */
export function listReferences(
  template: Template,
  exercises: readonly Exercise[],
  own: Reference,
): readonly Reference[] {
  const percentSources = new Set(
    template.weeks
      .flatMap((week) => week.workouts)
      .flatMap((workout) => workout.exercises)
      .flatMap((entry) => [...entry.sets, ...(entry.warmup ?? [])])
      .flatMap(({ weight }) => (weight?.type === "percent" ? [weight.startValue] : [])),
  );
  const present = template.startValues.filter(
    ({ id, name, unit }) =>
      unit === "kg" && (percentSources.has(id) || id.endsWith("-1rm") || name.endsWith("1RM")),
  );
  const others = exercises
    .filter(({ kind }) => kind === "weightReps")
    .map(({ id, name }) => ({ id: `${id}-1rm`, name: `${name} 1RM` }))
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
  // Startwerte des Templates bleiben auch bei gleichem Namen wählbar, es sind verschiedene Werte.
  const listed = [own, ...present.filter(({ id }) => id !== own.id)];
  const names = new Set(listed.map(({ name }) => name));
  const ids = new Set(listed.map(({ id }) => id));
  const added = others.filter(({ id, name }) => {
    if (ids.has(id) || names.has(name)) return false;
    ids.add(id);
    names.add(name);
    return true;
  });
  return [...listed, ...added].map(({ id, name }) => ({ id, name }));
}
