import type { ExerciseKind, WorkoutExercise, WorkSet } from "../../shared";
import { readNumber } from "../startValueInput";

/** Eine Satzgruppe, wie sie in den Feldern steht. „kept“ heißt: angezeigt, aber nicht änderbar. */
export type SetForm = {
  readonly type: WorkSet["type"];
  readonly count: string;
  readonly repsKind: "number" | "range" | "max" | "kept";
  readonly reps: string;
  readonly repsTo: string;
  readonly weightKind: "none" | "fixed" | "percent" | "kept";
  readonly kg: string;
  readonly percent: string;
  /** ID des Startwerts, auf den sich der Prozentwert bezieht. */
  readonly reference: string;
  readonly rir: string;
  readonly rirTo: string;
  readonly meters: string;
  readonly seconds: string;
  /** Die Satzgruppe, aus der das Formular entstand, mit allem, was sich hier nicht ändern lässt. */
  readonly source: WorkSet;
};

export type EntryForm = { readonly sets: readonly SetForm[]; readonly restSeconds: number };

export type SetField = "reps" | "weight" | "rir" | "meters" | "seconds";

/** Welche Angaben es bei welcher Art gibt. */
export const fieldsByKind: Readonly<Record<ExerciseKind, readonly SetField[]>> = {
  weightReps: ["reps", "weight", "rir"],
  reps: ["reps", "rir"],
  distance: ["meters", "weight"],
  check: ["seconds"],
  hold: ["seconds"],
};

export const newEntry: Pick<WorkoutExercise, "sets" | "restSeconds"> = {
  sets: [{ type: "normal" }],
  restSeconds: 120,
};

export function entryFormOf(
  entry: Pick<WorkoutExercise, "sets" | "restSeconds">,
  reference: string,
): EntryForm {
  const sets = entry.sets.map((set) => setFormOf(set, reference));
  return { sets, restSeconds: entry.restSeconds };
}

export function setFormOf(set: WorkSet, ownReference: string): SetForm {
  const { type, count = 1, reps, weight, rir, meters, seconds } = set;
  const text = (value: number | undefined) =>
    value === undefined ? "" : String(value).replace(".", ",");
  const isRelative = typeof reps === "object" && "startValue" in reps;
  const repsRange = typeof reps === "object" && !("startValue" in reps) ? reps : undefined;
  const rirRange = typeof rir === "object" ? rir : undefined;
  const isEditable = weight?.type === "fixed" || weight?.type === "percent";
  return {
    type,
    count: text(count),
    repsKind: isRelative ? "kept" : repsRange ? "range" : reps === "max" ? "max" : "number",
    reps: text(repsRange?.from ?? (typeof reps === "number" ? reps : undefined)),
    repsTo: text(repsRange?.to),
    weightKind: !weight ? "none" : isEditable ? weight.type : "kept",
    kg: text(weight?.type === "fixed" ? weight.kg : undefined),
    percent: text(weight?.type === "percent" ? weight.percent : undefined),
    reference: weight?.type === "percent" ? weight.startValue : ownReference,
    rir: text(rirRange?.from ?? (typeof rir === "number" ? rir : undefined)),
    rirTo: text(rirRange?.to),
    meters: text(meters),
    seconds: text(seconds),
    source: set,
  };
}

/** Eine neue Gruppe übernimmt die Werte der letzten. */
export function withAddedSet(form: EntryForm): EntryForm {
  return { ...form, sets: [...form.sets, ...form.sets.slice(-1)] };
}

export function withoutSet(form: EntryForm, setIndex: number): EntryForm {
  return { ...form, sets: form.sets.filter((_, index) => index !== setIndex) };
}

export function withChangedSet(
  form: EntryForm,
  setIndex: number,
  patch: Partial<SetForm>,
): EntryForm {
  const sets = form.sets.map((set, index) => (index === setIndex ? { ...set, ...patch } : set));
  return { ...form, sets };
}

export function withRestStep(form: EntryForm, direction: 1 | -1): EntryForm {
  return { ...form, restSeconds: Math.max(0, form.restSeconds + direction * 15) };
}

type NumberField =
  | "count"
  | "reps"
  | "repsTo"
  | "kg"
  | "percent"
  | "rir"
  | "rirTo"
  | "meters"
  | "seconds";

/** Leere Felder ergeben nichts, unlesbare keine Zahl (NaN). */
type SetNumbers = Readonly<Record<NumberField, number | undefined>>;

function readSetNumbers(form: SetForm): SetNumbers {
  return {
    count: readNumber(form.count),
    reps: readNumber(form.reps),
    repsTo: readNumber(form.repsTo),
    kg: readNumber(form.kg),
    percent: readNumber(form.percent),
    rir: readNumber(form.rir),
    rirTo: readNumber(form.rirTo),
    meters: readNumber(form.meters),
    seconds: readNumber(form.seconds),
  };
}

/** Je Feld ein Text, leer heißt: in Ordnung. */
export type SetProblems = Readonly<Record<"count" | SetField, string>>;

export function findEntryProblems(
  form: EntryForm,
  kind: ExerciseKind,
): readonly SetProblems[] {
  return form.sets.map((set) => findSetProblems(set, kind));
}

function findSetProblems(form: SetForm, kind: ExerciseKind): SetProblems {
  const numbers = readSetNumbers(form);
  return checkSetNumbers(form, kind, numbers);
}

/** Fehlende Angaben sind hier noch erlaubt, sie fallen beim Speichern des Templates auf. */
function checkSetNumbers(form: SetForm, kind: ExerciseKind, numbers: SetNumbers): SetProblems {
  const { count, reps, repsTo, kg, percent, rir, rirTo, meters, seconds } = numbers;
  const isBelow = (value: number | undefined, least: number) =>
    value !== undefined && !(value >= least);
  const isNoCount = (value: number | undefined) =>
    isBelow(value, 1) || !Number.isInteger(value ?? 1);
  const isNotPositive = (value: number | undefined) => value !== undefined && !(value > 0);
  const isNoRange = (from: number | undefined, to: number | undefined) =>
    from === undefined || to === undefined ? from !== to : !(from < to);
  const all = {
    reps:
      form.repsKind === "number" && isNoCount(reps)
        ? "Bitte eine ganze Zahl ab 1 eingeben."
        : form.repsKind === "range" &&
            (isNoCount(reps) || isNoCount(repsTo) || isNoRange(reps, repsTo))
          ? "Bitte zwei ganze Zahlen ab 1 eingeben, die zweite größer als die erste."
          : "",
    weight:
      form.weightKind === "fixed" && isNotPositive(kg)
        ? "Bitte eine Zahl über 0 eingeben."
        : form.weightKind === "percent" && (isNotPositive(percent) || (percent ?? 0) > 200)
          ? "Bitte eine Zahl über 0 und höchstens 200 eingeben."
          : "",
    rir:
      isBelow(rir, 0) || isBelow(rirTo, 0) || (rirTo !== undefined && isNoRange(rir, rirTo))
        ? "Bitte eine Zahl ab 0 eingeben, bei einem Bereich die zweite größer als die erste."
        : "",
    meters: isNotPositive(meters) ? "Bitte eine Zahl über 0 eingeben." : "",
    seconds: isNotPositive(seconds) ? "Bitte eine Zahl über 0 eingeben." : "",
  };
  const fields = fieldsByKind[kind];
  return {
    count: count === undefined || isNoCount(count) ? "Bitte eine ganze Zahl ab 1 eingeben." : "",
    reps: fields.includes("reps") ? all.reps : "",
    weight: fields.includes("weight") ? all.weight : "",
    rir: fields.includes("rir") ? all.rir : "",
    meters: fields.includes("meters") ? all.meters : "",
    seconds: fields.includes("seconds") ? all.seconds : "",
  };
}

export function hasProblems(problems: readonly SetProblems[]): boolean {
  return problems.some((set) => Object.values(set).some(Boolean));
}

export function readSets(form: EntryForm, kind: ExerciseKind): readonly WorkSet[] {
  return form.sets.map((set) => readSet(set, kind));
}

function readSet(form: SetForm, kind: ExerciseKind): WorkSet {
  const numbers = readSetNumbers(form);
  return buildSet(form, kind, numbers);
}

/** Was fehlt, fehlt auch im Satz. Die Prüfung des Templates nennt dann die Stelle. */
function buildSet(form: SetForm, kind: ExerciseKind, numbers: SetNumbers): WorkSet {
  const { source } = form;
  const { reps, repsTo, rir, rirTo } = numbers;
  const fields = fieldsByKind[kind];
  const range =
    reps === undefined || repsTo === undefined ? undefined : { from: reps, to: repsTo };
  const allReps = { number: reps, range, max: "max", kept: source.reps };
  const percent = {
    type: "percent",
    startValue: form.reference,
    ...(numbers.percent === undefined ? {} : { percent: numbers.percent }),
  };
  const fixed = { type: "fixed", ...(numbers.kg === undefined ? {} : { kg: numbers.kg }) };
  const allWeights = { none: undefined, fixed, percent, kept: source.weight };
  const isCountNeeded = numbers.count !== 1 || source.count !== undefined;
  const values: Readonly<Record<string, unknown>> = {
    ...source,
    type: form.type,
    count: isCountNeeded ? numbers.count : undefined,
    reps: fields.includes("reps") ? allReps[form.repsKind] : undefined,
    weight: fields.includes("weight") ? allWeights[form.weightKind] : undefined,
    rir: !fields.includes("rir")
      ? undefined
      : rir !== undefined && rirTo !== undefined
        ? { from: rir, to: rirTo }
        : rir,
    meters: fields.includes("meters") ? numbers.meters : undefined,
    seconds: fields.includes("seconds") ? numbers.seconds : undefined,
  };
  const present = Object.entries(values).filter(([, value]) => value !== undefined);
  return Object.fromEntries(present) as WorkSet;
}
