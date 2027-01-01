import type { Template, Workout, WorkoutExercise } from "../../shared";

/** Gilt eine Änderung in jeder Woche oder nur in der angezeigten? */
export type Scope = "all" | "week";

export type Week = Template["weeks"][number];

export type WorkoutPlace = { readonly weekIndex: number; readonly workoutIndex: number };

export function startScope(template: Template): Scope {
  const weeks = template.weeks.map((week) => JSON.stringify(week.workouts));
  return new Set(weeks).size <= 1 ? "all" : "week";
}

export function changeWeeks(
  template: Template,
  weekIndex: number,
  scope: Scope,
  change: (week: Week) => Week,
): Template {
  const weeks = template.weeks.map((week, index) =>
    scope === "all" || index === weekIndex ? change(week) : week,
  );
  return { ...template, weeks };
}

/** Wochen ohne ein Training an dieser Stelle bleiben, wie sie sind. */
export function changeWorkout(
  template: Template,
  { weekIndex, workoutIndex }: WorkoutPlace,
  scope: Scope,
  change: (workout: Workout) => Workout,
): Template {
  return changeWeeks(template, weekIndex, scope, (week) =>
    changeWorkoutAt(week, workoutIndex, change),
  );
}

function changeWorkoutAt(
  week: Week,
  workoutIndex: number,
  change: (workout: Workout) => Workout,
): Week {
  const workouts = week.workouts.map((workout, index) =>
    index === workoutIndex ? change(workout) : workout,
  );
  return { ...week, workouts };
}

export function findWorkout(
  template: Template,
  { weekIndex, workoutIndex }: WorkoutPlace,
): Workout | undefined {
  return template.weeks[weekIndex]?.workouts[workoutIndex];
}

export function renameWorkout(
  template: Template,
  place: WorkoutPlace,
  scope: Scope,
  name: string,
): Template {
  return changeWorkout(template, place, scope, (workout) => ({ ...workout, name }));
}

export function addWorkout(template: Template, weekIndex: number, scope: Scope): Template {
  return changeWeeks(template, weekIndex, scope, withNewWorkout);
}

function withNewWorkout(week: Week): Week {
  const workout: Workout = { name: `Tag ${week.workouts.length + 1}`, exercises: [] };
  return { ...week, workouts: [...week.workouts, workout] };
}

/** Jede Woche behält mindestens ein Training. */
export function canRemoveWorkout(
  template: Template,
  { weekIndex, workoutIndex }: WorkoutPlace,
  scope: Scope,
): boolean {
  return template.weeks
    .filter((_, index) => scope === "all" || index === weekIndex)
    .filter((week) => workoutIndex < week.workouts.length)
    .every((week) => week.workouts.length > 1);
}

export function removeWorkout(
  template: Template,
  { weekIndex, workoutIndex }: WorkoutPlace,
  scope: Scope,
): Template {
  return changeWeeks(template, weekIndex, scope, (week) => withoutWorkout(week, workoutIndex));
}

function withoutWorkout(week: Week, workoutIndex: number): Week {
  return { ...week, workouts: week.workouts.filter((_, index) => index !== workoutIndex) };
}

/** Die neue Woche ist eine Kopie der letzten. */
export function addWeek(template: Template): Template {
  return { ...template, weeks: [...template.weeks, ...template.weeks.slice(-1)] };
}

export function canRemoveWeek(template: Template): boolean {
  return template.weeks.length > 1;
}

export function removeWeek(template: Template, weekIndex: number): Template {
  return { ...template, weeks: template.weeks.filter((_, index) => index !== weekIndex) };
}

/** Der wievielte Eintrag dieser Übung im Training, von 0 an. So findet er sich in anderen Wochen. */
export type EntryKey = { readonly exercise: string; readonly occurrence: number };

export function entryKey(workout: Workout | undefined, entryIndex: number): EntryKey {
  const entries = workout?.exercises ?? [];
  const exercise = entries[entryIndex]?.exercise ?? "";
  const occurrence = entries
    .slice(0, entryIndex)
    .filter((entry) => entry.exercise === exercise).length;
  return { exercise, occurrence };
}

/** Kommt der Eintrag nicht vor, ist das Ergebnis −1. */
function findEntryIndex(workout: Workout, { exercise, occurrence }: EntryKey): number {
  const found = workout.exercises.flatMap((entry, index) =>
    entry.exercise === exercise ? [index] : [],
  );
  return found[occurrence] ?? -1;
}

/** Nur was sich geändert hat. Die Sätze gelten als eine Angabe. */
export type EntryPatch = Partial<Pick<WorkoutExercise, "sets" | "restSeconds">>;

export function patchEntry(
  template: Template,
  place: WorkoutPlace,
  scope: Scope,
  key: EntryKey,
  patch: EntryPatch,
): Template {
  return changeWorkout(template, place, scope, (workout) => {
    const index = findEntryIndex(workout, key);
    return withPatchedEntry(workout, index, patch);
  });
}

function withPatchedEntry(workout: Workout, entryIndex: number, patch: EntryPatch): Workout {
  const exercises = workout.exercises.map((entry, index) =>
    index === entryIndex ? { ...entry, ...patch } : entry,
  );
  return { ...workout, exercises };
}

export function addEntry(
  template: Template,
  place: WorkoutPlace,
  scope: Scope,
  entry: WorkoutExercise,
): Template {
  return changeWorkout(template, place, scope, (workout) => withAddedEntry(workout, entry));
}

function withAddedEntry(workout: Workout, entry: WorkoutExercise): Workout {
  return { ...workout, exercises: [...workout.exercises, entry] };
}

export function removeEntry(
  template: Template,
  place: WorkoutPlace,
  scope: Scope,
  key: EntryKey,
): Template {
  return changeWorkout(template, place, scope, (workout) => {
    const index = findEntryIndex(workout, key);
    return withoutEntry(workout, index);
  });
}

/** Ein Wechsel braucht zwei Übungen. Die übrige wird deshalb zur normalen Übung. */
function withoutEntry(workout: Workout, entryIndex: number): Workout {
  const removed = workout.exercises[entryIndex];
  if (!removed) return workout;
  const exercises = workout.exercises
    .filter((entry) => entry !== removed)
    .map((entry) => {
      if (removed.pair === undefined || entry.pair !== removed.pair) return entry;
      const { pair: _, ...single } = entry;
      return single;
    });
  return { ...workout, exercises };
}

export type Direction = 1 | -1;

export function moveEntry(
  template: Template,
  place: WorkoutPlace,
  scope: Scope,
  key: EntryKey,
  direction: Direction,
): Template {
  return changeWorkout(template, place, scope, (workout) => {
    const index = findEntryIndex(workout, key);
    return movedEntry(workout, index, direction);
  });
}

/** Übungen im Wechsel wandern zusammen, und nichts kommt dazwischen. Am Rand ändert sich nichts. */
export function movedEntry(
  workout: Workout,
  entryIndex: number,
  direction: Direction,
): Workout {
  const blocks: WorkoutExercise[][] = [];
  for (const entry of workout.exercises) {
    const last = blocks.at(-1);
    if (last && entry.pair !== undefined && last[0]?.pair === entry.pair) last.push(entry);
    else blocks.push([entry]);
  }
  const moving = workout.exercises[entryIndex];
  const from = blocks.findIndex((block) => block.some((entry) => entry === moving));
  const block = blocks[from];
  const other = blocks[from + direction];
  if (!moving || !block || !other) return workout;
  blocks[from] = other;
  blocks[from + direction] = block;
  return { ...workout, exercises: blocks.flat() };
}

/** Wo der Eintrag nach dem Verschieben steht. */
export function followEntry(
  before: Workout | undefined,
  entryIndex: number,
  after: Workout | undefined,
): number {
  const entry = before?.exercises[entryIndex];
  return after?.exercises.findIndex((other) => other === entry) ?? -1;
}

/** Wochen, in denen dieselbe Übung andere Sätze hat als hier, gezählt von 1 an. */
export function listDifferingWeeks(
  template: Template,
  { weekIndex, workoutIndex }: WorkoutPlace,
  { exercise, occurrence }: EntryKey,
): readonly number[] {
  const setsPerWeek = template.weeks.map((week) => {
    const entries = week.workouts[workoutIndex]?.exercises ?? [];
    const entry = entries.filter((other) => other.exercise === exercise)[occurrence];
    return entry && JSON.stringify(entry.sets);
  });
  const own = setsPerWeek[weekIndex];
  return setsPerWeek.flatMap((sets, index) =>
    sets === undefined || sets === own ? [] : [index + 1],
  );
}
