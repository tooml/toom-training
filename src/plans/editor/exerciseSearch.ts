import type { Exercise, ExerciseKind } from "../../shared";

export function searchExercises(
  exercises: readonly Exercise[],
  search: string,
): readonly Exercise[] {
  const wanted = search.trim().toLocaleLowerCase("de");
  return exercises.filter(({ name }) => name.toLocaleLowerCase("de").includes(wanted));
}

/** Groß- und Kleinschreibung und Leerzeichen am Rand machen noch keine andere Übung. */
export function findSameName(
  exercises: readonly Exercise[],
  name: string,
): Exercise | undefined {
  const wanted = name.trim().toLocaleLowerCase("de");
  return exercises.find((exercise) => exercise.name.trim().toLocaleLowerCase("de") === wanted);
}

export function createExercise(id: string, name: string, kind: ExerciseKind): Exercise {
  return { id, name: name.trim(), kind };
}

export type AddStep = "correct" | "ask" | "add";

export function chooseAddStep(name: string, same: Exercise | undefined): AddStep {
  if (!name.trim()) return "correct";
  return same ? "ask" : "add";
}

export function nameProblem(name: string, isChecked: boolean): string {
  return isChecked && !name.trim() ? "Bitte ausfüllen." : "";
}

export function emptyListText(all: readonly Exercise[], found: readonly Exercise[]): string {
  if (found.length > 0) return "";
  return all.length === 0 ? "Es gibt noch keine Übungen." : "Keine Übung gefunden.";
}

export function sameNameDetail(same: Exercise, kindName: string): string {
  return `„${same.name}“ (${kindName}) ist schon in der App.`;
}

/** Die Reihenfolge, in der die Arten zur Wahl stehen. */
export function listKinds(
  names: Readonly<Record<ExerciseKind, string>>,
): readonly { readonly id: ExerciseKind; readonly name: string }[] {
  return Object.entries(names).map(([id, name]) => ({ id: id as ExerciseKind, name }));
}
