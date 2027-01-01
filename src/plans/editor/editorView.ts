import type { AppContent, Template, Workout } from "../../shared";
import type { EntryView, WorkoutView } from "../entryView";
import type { Issue } from "../issue";
import { findRunningPlan } from "../planLibrary";
import { amountText, type Names, weightText } from "../setText";
import { weekView } from "../templateView";
import type { OpenEntry, TemplateDraft } from "./draft";
import { isDraftChanged } from "./draftSaving";
import { fieldsByKind, type SetForm, type SetProblems } from "./setForm";
import { findWorkout, movedEntry, type Scope } from "./templateEdits";

export function startStep(draft: TemplateDraft | undefined): "ask" | "start" {
  return draft ? "ask" : "start";
}

export const scopeNames: readonly { readonly id: Scope; readonly name: string }[] = [
  { id: "all", name: "Alle Wochen" },
  { id: "week", name: "Nur diese Woche" },
];

export function titleOf(name: string): string {
  return name.trim() || "Ohne Namen";
}

export type WorkoutRows = {
  readonly title: string;
  readonly name: string;
  readonly rows: readonly {
    readonly name: string;
    readonly summary: string;
    readonly partner: string;
  }[];
};

export function listWorkoutRows(
  template: Template,
  weekIndex: number,
  names: Names,
): readonly WorkoutRows[] {
  const { workouts } = weekView(template, weekIndex, names);
  return markIncomplete(workouts, template, weekIndex, names);
}

/** Eine Kurzvorgabe mit Lücken wäre unlesbar, deshalb steht dort, dass etwas fehlt. */
function markIncomplete(
  views: readonly WorkoutView[],
  template: Template,
  weekIndex: number,
  names: Names,
): readonly WorkoutRows[] {
  const workouts = template.weeks[weekIndex]?.workouts ?? [];
  return workouts.map((workout, workoutIndex) => ({
    name: workout.name,
    title: workout.name.trim() || "Ohne Namen",
    rows: workout.exercises.map(({ exercise, sets }, entryIndex) => {
      const view = views[workoutIndex]?.entries[entryIndex];
      const kind = names.kinds.get(exercise);
      const isIncomplete = sets.some(
        ({ reps, meters, seconds, weight }) =>
          ((kind === "weightReps" || kind === "reps") && reps === undefined) ||
          (kind === "distance" && meters === undefined) ||
          (kind === "hold" && seconds === undefined) ||
          (weight?.type === "percent" && weight.percent === undefined) ||
          (weight?.type === "fixed" && weight.kg === undefined),
      );
      return {
        name: view?.name ?? exercise,
        summary: isIncomplete ? "Angaben fehlen noch" : (view?.summary ?? ""),
        partner: view?.partner ?? "",
      };
    }),
  }));
}

/** Leer, wenn aus dem Template gerade kein Plan läuft. */
export function runningNote(content: AppContent, templateId: string): string {
  const plan = findRunningPlan(content);
  return noteFor(plan?.template.id, templateId);
}

function noteFor(runningId: string | undefined, templateId: string): string {
  return runningId === templateId
    ? "Aus diesem Template läuft ein Plan. Er bleibt unverändert."
    : "";
}

export type IssuesView = { readonly title: string; readonly issues: readonly Issue[] };

export function issuesView(issues: readonly Issue[], isShown: boolean): IssuesView {
  const longest = 10;
  if (!isShown || issues.length === 0) return { title: "", issues: [] };
  const more = issues.length - longest;
  return {
    title: `Noch nicht gespeichert, es fehlt etwas.${more > 0 ? ` Die ersten ${longest} von ${issues.length} Stellen:` : ""}`,
    issues: issues.slice(0, longest),
  };
}

export type EntryInfo = {
  readonly position: string;
  readonly scope: string;
  readonly partner: string;
  readonly note: string;
  readonly warmup: readonly string[];
  readonly isPlaced: boolean;
  readonly canRaise: boolean;
  readonly canLower: boolean;
  readonly removeDetail: string;
};

/** Was die Seite einer Übung außer den Feldern zeigt. */
export function entryInfo(draft: TemplateDraft, entry: OpenEntry, names: Names): EntryInfo {
  const found = findWorkout(draft.template, entry.place);
  const workout = knownWorkout(found);
  const position = positionOf(entry);
  const week = weekView(draft.template, entry.place.weekIndex, names);
  const view = pickEntryView(week.workouts, entry);
  const raised = movedEntry(workout, position, -1);
  const lowered = movedEntry(workout, position, 1);
  return describeEntry(draft, entry, workout, view, raised, lowered);
}

function pickEntryView(
  workouts: readonly WorkoutView[],
  { place, entryIndex = -1 }: OpenEntry,
): EntryView | undefined {
  return workouts[place.workoutIndex]?.entries[entryIndex];
}

/** Ein neuer Eintrag steht noch nirgends und lässt sich deshalb nicht verschieben. */
function positionOf({ entryIndex = -1 }: OpenEntry): number {
  return entryIndex;
}

function knownWorkout(workout: Workout | undefined): Workout {
  return workout ?? { name: "", exercises: [] };
}

function describeEntry(
  { scope, template }: TemplateDraft,
  { place, entryIndex }: OpenEntry,
  workout: Workout,
  view: EntryView | undefined,
  raised: Workout,
  lowered: Workout,
): EntryInfo {
  const isPlaced = entryIndex !== undefined;
  const count = workout.exercises.length;
  const inWeek = `Woche ${place.weekIndex + 1}`;
  const isAll = scope === "all" && template.weeks.length > 1;
  return {
    position: [
      inWeek,
      workout.name,
      isPlaced ? `Übung ${entryIndex + 1} von ${count}` : "neue Übung",
    ]
      .filter(Boolean)
      .join(", "),
    scope: isAll ? "Änderungen gelten für alle Wochen." : `Änderungen gelten nur für ${inWeek}.`,
    partner: view?.partner ?? "",
    note: view?.note ?? "",
    warmup: (view?.sets ?? [])
      .filter((set) => set.label === "Aufwärmen")
      .map((set) => set.text),
    isPlaced,
    canRaise: raised !== workout,
    canLower: lowered !== workout,
    removeDetail: [
      isAll ? "Sie verschwindet aus diesem Training in allen Wochen." : `Sie verschwindet nur aus ${inWeek}.`,
      view?.partner ? "Der Wechsel wird aufgelöst, die andere Übung bleibt einzeln stehen." : "",
    ]
      .filter(Boolean)
      .join(" "),
  };
}

/** Die markierten Felder liegen oft weiter oben, deshalb steht der Hinweis auch am Knopf. */
export function correctionNote(hasProblems: boolean, isChecked: boolean): string {
  return hasProblems && isChecked ? "Bitte prüfe die markierten Felder." : "";
}

export function pendingName({ entry }: TemplateDraft): string {
  return entry?.exercise.name ?? "";
}

export function overwriteText(weeks: readonly number[]): string {
  const list = new Intl.ListFormat("de-DE").format(weeks.map(String));
  return `In Woche ${list} hat diese Übung andere Sätze. Sie werden überschrieben.`;
}

export type ApplyStep = "correct" | "ask" | "apply";

export function chooseApplyStep(hasProblems: boolean, weeks: readonly number[]): ApplyStep {
  if (hasProblems) return "correct";
  return weeks.length > 0 ? "ask" : "apply";
}

/** Welche Felder eine Satzgruppe zeigt und was daran nicht änderbar ist. */
export type SetGroupView = {
  readonly id: string;
  readonly title: string;
  readonly types: readonly { readonly id: string; readonly name: string }[];
  readonly hasRepsChoice: boolean;
  readonly hasReps: boolean;
  readonly hasRepsTo: boolean;
  readonly repsLabel: string;
  readonly hasWeightChoice: boolean;
  readonly hasKg: boolean;
  readonly hasPercent: boolean;
  readonly hasRir: boolean;
  readonly hasMeters: boolean;
  readonly hasSeconds: boolean;
  readonly secondsLabel: string;
  /** Angaben, die der Editor nur anzeigt. */
  readonly kept: string;
};

export function setGroupView(
  form: SetForm,
  setIndex: number,
  entry: OpenEntry,
  names: Names,
): SetGroupView {
  const reps = amountText({ reps: form.source.reps }, names, "");
  const weight = weightText(form.source.weight, names);
  return describeSetGroup(form, setIndex, entry, reps.long, weight);
}

function describeSetGroup(
  form: SetForm,
  setIndex: number,
  { exercise }: OpenEntry,
  keptReps: string,
  keptWeight: string,
): SetGroupView {
  const fields = fieldsByKind[exercise.kind];
  const { perSide, heightCm, type } = form.source;
  const hasReps = fields.includes("reps");
  const hasWeight = fields.includes("weight");
  const kept = [
    hasReps && form.repsKind === "kept" ? keptReps : "",
    hasWeight && form.weightKind === "kept" ? keptWeight : "",
    perSide ? "je Seite" : "",
    heightCm === undefined ? "" : `Höhe ${String(heightCm).replace(".", ",")} cm`,
  ].filter(Boolean);
  return {
    id: `set-${setIndex}`,
    title: `Satzgruppe ${setIndex + 1}`,
    types: [
      { id: "normal", name: "Normal" },
      { id: "top", name: "Topsatz" },
      { id: "backoff", name: "Danach" },
    ].concat(type === "test" ? [{ id: "test", name: "Testversuch" }] : []),
    hasRepsChoice: hasReps && form.repsKind !== "kept",
    hasReps: hasReps && (form.repsKind === "number" || form.repsKind === "range"),
    hasRepsTo: hasReps && form.repsKind === "range",
    repsLabel: form.repsKind === "range" ? "Von" : "Anzahl",
    hasWeightChoice: hasWeight && form.weightKind !== "kept",
    hasKg: hasWeight && form.weightKind === "fixed",
    hasPercent: hasWeight && form.weightKind === "percent",
    hasRir: fields.includes("rir"),
    hasMeters: fields.includes("meters"),
    hasSeconds: fields.includes("seconds"),
    secondsLabel: exercise.kind === "check" ? "Dauer in s (freiwillig)" : "Zeit in s",
    kept: kept.length > 0 ? `Nicht änderbar: ${kept.join(", ")}` : "",
  };
}

const noProblems: SetProblems = {
  count: "",
  reps: "",
  weight: "",
  rir: "",
  meters: "",
  seconds: "",
};

/** Fehler stehen erst nach dem ersten Versuch an den Feldern. */
export function shownProblems(
  problems: readonly SetProblems[],
  setIndex: number,
  isChecked: boolean,
): SetProblems {
  return (isChecked ? problems[setIndex] : undefined) ?? noProblems;
}

export function cancelStep(draft: TemplateDraft): "ask" | "leave" {
  const isChanged = isDraftChanged(draft);
  return askIf(isChanged);
}

function askIf(isNeeded: boolean): "ask" | "leave" {
  return isNeeded ? "ask" : "leave";
}

export function removeWorkoutDetail({ scope, weekIndex }: TemplateDraft): string {
  return scope === "all"
    ? "Es verschwindet mit seinen Übungen aus allen Wochen."
    : `Es verschwindet mit seinen Übungen nur aus Woche ${weekIndex + 1}.`;
}

/** Ein zweiter Tipp klappt wieder zu, dann ist nichts offen (−1). */
export function toggled(open: number, index: number): number {
  return open === index ? -1 : index;
}
