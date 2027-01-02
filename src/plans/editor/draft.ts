import type { AppContent, Exercise, Template, WorkoutExercise } from "../../shared";
import {
  addEntry,
  type Direction,
  type EntryPatch,
  entryKey,
  findWorkout,
  followEntry,
  listDifferingWeeks,
  moveEntry,
  patchEntry,
  removeEntry,
  type Scope,
  startScope,
  type WorkoutPlace,
} from "./templateEdits";
import { listReferences, ownReference, type Reference } from "./references";
import { type EntryForm, entryFormOf, newEntry, readSets } from "./setForm";
import { withExercise, withoutUnused, withStartValues } from "./templateUse";

/** Die Übung, die gerade bearbeitet wird, mit allem, was noch nicht übernommen ist. */
export type OpenEntry = {
  readonly place: WorkoutPlace;
  /** Fehlt bei einer neuen Übung, sie steht noch nicht im Training. */
  readonly entryIndex?: number;
  readonly exercise: Exercise;
  readonly form: EntryForm;
  /** Die Eingaben beim Öffnen. Nur was davon abweicht, wird übernommen. */
  readonly initial: EntryForm;
  /** Das Template beim Öffnen. Verwerfen macht auch das Verschieben rückgängig. */
  readonly before: Template;
};

/** Ein Template in Arbeit. Es darf unvollständig sein. */
export type TemplateDraft = {
  readonly version: 1;
  /** Stand beim Öffnen. */
  readonly start: Template;
  /** Der Stand beim Öffnen war gespeichert, das Template ist also nicht neu. */
  readonly isStored: boolean;
  readonly template: Template;
  readonly scope: Scope;
  readonly weekIndex: number;
  readonly entry?: OpenEntry;
};

export function openDraft(template: Template, isStored: boolean): TemplateDraft {
  const scope = startScope(template);
  return { version: 1, start: template, isStored, template, scope, weekIndex: 0 };
}

export type NewTemplate = {
  readonly name: string;
  readonly description: string;
  readonly weeks: number;
  readonly workouts: number;
};

export function createTemplate(id: string, input: NewTemplate): Template {
  const workouts = Array.from({ length: input.workouts }, (_, index) => ({
    name: `Tag ${index + 1}`,
    exercises: [],
  }));
  return {
    format: "toom-training-template",
    version: 1,
    id,
    name: input.name.trim(),
    description: input.description.trim(),
    goals: [],
    startValues: [],
    exercises: [],
    weeks: Array.from({ length: input.weeks }, () => ({ workouts })),
  };
}

export function copyTemplate(template: Template, id: string): Template {
  return { ...template, id, name: `${template.name} (Kopie)` };
}

/** Was eine Änderung überflüssig macht, verschwindet. Die Woche bleibt in den Grenzen. */
export function withTemplate(draft: TemplateDraft, changed: Template): TemplateDraft {
  const template = withoutUnused(draft.template, changed);
  return placeTemplate(draft, template);
}

function placeTemplate(draft: TemplateDraft, template: Template): TemplateDraft {
  const weekIndex = Math.min(draft.weekIndex, template.weeks.length - 1);
  return { ...draft, template, weekIndex };
}

/** Übungen, wie sie in der App stehen, dazu die neuen aus dem Entwurf. Nach Name sortiert. */
export function listExercises(content: AppContent, template: Template): readonly Exercise[] {
  const all = [...template.exercises, ...content.exercises];
  return [...new Map(all.map((exercise) => [exercise.id, exercise])).values()].sort((a, b) =>
    a.name.localeCompare(b.name, "de"),
  );
}

export function findExercise(
  exercises: readonly Exercise[],
  id: string | undefined,
): Exercise | undefined {
  return exercises.find((exercise) => exercise.id === id);
}

export function openNewEntry(
  draft: TemplateDraft,
  workoutIndex: number,
  exercise: Exercise,
): TemplateDraft {
  const { id } = ownReference(draft.template, exercise);
  const form = entryFormOf(newEntry, id);
  const place = { weekIndex: draft.weekIndex, workoutIndex };
  return { ...draft, entry: { place, exercise, form, initial: form, before: draft.template } };
}

export function openEntry(
  draft: TemplateDraft,
  workoutIndex: number,
  entryIndex: number,
  exercises: readonly Exercise[],
): TemplateDraft {
  const place = { weekIndex: draft.weekIndex, workoutIndex };
  const workout = findWorkout(draft.template, place);
  const entry = requireEntry(workout?.exercises, entryIndex);
  const found = findExercise(exercises, entry.exercise);
  const exercise = requireExercise(found);
  const { id } = ownReference(draft.template, exercise);
  const form = entryFormOf(entry, id);
  return {
    ...draft,
    entry: { place, entryIndex, exercise, form, initial: form, before: draft.template },
  };
}

function requireEntry(
  entries: readonly WorkoutExercise[] | undefined,
  entryIndex: number,
): WorkoutExercise {
  const entry = entries?.[entryIndex];
  if (!entry) throw new Error("Diese Übung steht nicht im Training");
  return entry;
}

function requireExercise(exercise: Exercise | undefined): Exercise {
  if (!exercise) throw new Error("Diese Übung gibt es nicht");
  return exercise;
}

export function withForm(draft: TemplateDraft, form: EntryForm): TemplateDraft {
  return draft.entry ? { ...draft, entry: { ...draft.entry, form } } : draft;
}

/** Verwirft, was an der offenen Übung noch nicht übernommen ist. */
export function closeEntry({ entry, ...draft }: TemplateDraft): TemplateDraft {
  return entry ? { ...draft, template: entry.before } : draft;
}

/** Gibt es an der offenen Übung etwas, das beim Schließen verloren ginge? */
export function isEntryPending({ entry, template }: TemplateDraft): boolean {
  if (!entry) return false;
  return (
    JSON.stringify(entry.form) !== JSON.stringify(entry.initial) ||
    JSON.stringify(entry.before) !== JSON.stringify(template)
  );
}

/** Ändert das Template selbst. Eine unverändert offene Übung zählt danach nicht als offene Eingabe. */
export function editTemplate(
  draft: TemplateDraft,
  change: (template: Template) => Template,
): TemplateDraft {
  const isPending = isEntryPending(draft);
  const settled = closeUnlessPending(draft, isPending);
  const changed = change(settled.template);
  return withTemplate(settled, changed);
}

function closeUnlessPending(draft: TemplateDraft, isPending: boolean): TemplateDraft {
  if (isPending) return draft;
  const { entry: _, ...closed } = draft;
  return closed;
}

export function listDraftReferences(
  content: AppContent,
  template: Template,
  exercise: Exercise,
): readonly Reference[] {
  const own = ownReference(template, exercise);
  const exercises = listExercises(content, template);
  return listReferences(template, exercises, own);
}

/** Übernimmt die offene Übung in das Training, je nach Auswahl in allen Wochen. */
export function applyEntry(
  draft: TemplateDraft,
  entry: OpenEntry,
  content: AppContent,
): TemplateDraft {
  const sets = readSets(entry.form, entry.exercise.kind);
  const references = listDraftReferences(content, draft.template, entry.exercise);
  const placed = placeEntry(draft, entry, sets);
  const known = listExercises(content, draft.template);
  const withOwn = withExercise(placed, entry.exercise, known);
  const complete = withStartValues(withOwn, references);
  const changed = withTemplate(draft, complete);
  return withoutEntry(changed);
}

function placeEntry(
  draft: TemplateDraft,
  entry: OpenEntry,
  sets: WorkoutExercise["sets"],
): Template {
  const { template, scope } = draft;
  const workout = findWorkout(template, entry.place);
  const key = entryKey(workout, indexOf(entry));
  const added = { exercise: entry.exercise.id, sets, restSeconds: entry.form.restSeconds };
  return pickTemplate(
    isNew(entry),
    () => addEntry(template, entry.place, scope, added),
    () => patchEntry(template, entry.place, scope, key, changesOf(entry, sets)),
  );
}

function pickTemplate(
  isAdding: boolean,
  add: () => Template,
  patch: () => Template,
): Template {
  return isAdding ? add() : patch();
}

export function isNew(entry: OpenEntry): boolean {
  return entry.entryIndex === undefined;
}

function indexOf(entry: OpenEntry): number {
  return entry.entryIndex ?? -1;
}

/** Nur was geändert wurde, soll auch in anderen Wochen ankommen. */
function changesOf(
  { form, initial }: OpenEntry,
  sets: WorkoutExercise["sets"],
): EntryPatch {
  return {
    ...(JSON.stringify(form.sets) === JSON.stringify(initial.sets) ? {} : { sets }),
    ...(form.restSeconds === initial.restSeconds ? {} : { restSeconds: form.restSeconds }),
  };
}

function withoutEntry({ entry: _, ...draft }: TemplateDraft): TemplateDraft {
  return draft;
}

/** Wochen, deren abweichende Sätze beim Übernehmen verloren gingen. */
export function listOverwrittenWeeks(
  draft: TemplateDraft,
  entry: OpenEntry,
): readonly number[] {
  const workout = findWorkout(draft.template, entry.place);
  const key = entryKey(workout, indexOf(entry));
  const differing = listDifferingWeeks(draft.template, entry.place, key);
  return keepIfOverwriting(draft.scope, entry, differing);
}

function keepIfOverwriting(
  scope: Scope,
  { entryIndex, form, initial }: OpenEntry,
  weeks: readonly number[],
): readonly number[] {
  const changesSets = JSON.stringify(form.sets) !== JSON.stringify(initial.sets);
  return scope === "all" && entryIndex !== undefined && changesSets ? weeks : [];
}

export function removeOpenEntry(draft: TemplateDraft, entry: OpenEntry): TemplateDraft {
  const workout = findWorkout(draft.template, entry.place);
  const key = entryKey(workout, indexOf(entry));
  const template = removeEntry(draft.template, entry.place, draft.scope, key);
  const changed = withTemplate(draft, template);
  return withoutEntry(changed);
}

export function moveOpenEntry(
  draft: TemplateDraft,
  entry: OpenEntry,
  direction: Direction,
): TemplateDraft {
  const workout = findWorkout(draft.template, entry.place);
  const key = entryKey(workout, indexOf(entry));
  const template = moveEntry(draft.template, entry.place, draft.scope, key, direction);
  const moved = findWorkout(template, entry.place);
  const entryIndex = followEntry(workout, indexOf(entry), moved);
  return { ...draft, template, entry: { ...entry, entryIndex } };
}
