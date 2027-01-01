export type FieldKind =
  | "format"
  | "version"
  | "id"
  | "text"
  | "link"
  | "idList"
  | "list"
  | "listOrEmpty"
  | "object"
  | "unit"
  | "exerciseKind"
  | "setType"
  | "weightType"
  | "addedType"
  | "boolean"
  | "count"
  | "positive"
  | "zeroOrMore"
  | "number"
  | "percent"
  | "reps"
  | "rir"
  | "guide"
  /** Wird an der Angabe selbst geprüft, die eine eigene Form hat. */
  | "nested"
  /** Das Format kennt dieses Feld nicht. */
  | "unknown";

export type FieldRule = {
  readonly kind: FieldKind;
  readonly label: string;
  readonly isPlural?: boolean;
  readonly isOptional?: boolean;
};

export type Shape = Readonly<Record<string, FieldRule>>;

const name: FieldRule = { kind: "text", label: "Name" };
const id: FieldRule = { kind: "id", label: "ID" };
const reps: FieldRule = { kind: "reps", label: "Wiederholungen", isPlural: true };
const rir: FieldRule = { kind: "rir", label: "Reserve (RIR)", isOptional: true };
const weight: FieldRule = { kind: "nested", label: "Gewicht", isOptional: true };
const percent: FieldRule = { kind: "percent", label: "Prozentwert" };
const startValue: FieldRule = { kind: "id", label: "Startwert" };
const add: FieldRule = { kind: "number", label: "Zu- oder Abschlag („add“)" };
const weightType: FieldRule = { kind: "weightType", label: "Art des Gewichts („type“)" };

const count: Shape = { count: { kind: "count", label: "Zahl der Sätze", isOptional: true } };
const perSide: Shape = { perSide: { kind: "boolean", label: "„Je Seite“", isOptional: true } };
const setType: Shape = { type: { kind: "setType", label: "Satztyp" } };

const weightReps: Shape = { ...count, ...perSide, reps, weight, rir };
const repsOnly: Shape = {
  ...count,
  ...perSide,
  reps,
  rir,
  heightCm: { kind: "positive", label: "Höhe", isOptional: true },
};
const distance: Shape = {
  ...count,
  ...perSide,
  meters: { kind: "positive", label: "Strecke" },
  weight,
};
const check: Shape = {
  ...count,
  seconds: { kind: "positive", label: "Dauer", isOptional: true },
};
const hold: Shape = { ...count, ...perSide, seconds: { kind: "positive", label: "Zeit" } };

/** Welche Felder es wo gibt. Bei Namen mit „:open“ ist die Art unbekannt und nur sie ein Fehler. */
export const templateShapes = {
  template: {
    format: { kind: "format", label: "Format" },
    version: { kind: "version", label: "Version" },
    id,
    name,
    description: { kind: "text", label: "Kurzbeschreibung" },
    goals: { kind: "listOrEmpty", label: "Ziele", isPlural: true },
    startValues: { kind: "listOrEmpty", label: "Startwerte", isPlural: true },
    exercises: { kind: "list", label: "Übungen", isPlural: true },
    weeks: { kind: "list", label: "Wochen", isPlural: true },
  },
  goal: { name, target: { kind: "text", label: "Zielwert" } },
  startValue: {
    id,
    name,
    unit: { kind: "unit", label: "Einheit" },
    later: { kind: "boolean", label: "„Später“", isOptional: true },
    guide: { kind: "guide", label: "Richtwert", isOptional: true },
  },
  exercise: {
    id,
    name,
    kind: { kind: "exerciseKind", label: "Art" },
    weightStep: { kind: "positive", label: "Gewichtsschritt", isOptional: true },
    link: { kind: "link", label: "Link", isOptional: true },
    alternatives: { kind: "idList", label: "Ersatzübungen", isPlural: true, isOptional: true },
  },
  week: {
    name: { ...name, isOptional: true },
    workouts: { kind: "list", label: "Trainings", isPlural: true },
  },
  workout: { name, exercises: { kind: "list", label: "Übungen", isPlural: true } },
  entry: {
    exercise: { kind: "id", label: "Übungs-ID" },
    pair: { kind: "text", label: "Wechsel („pair“)", isOptional: true },
    warmup: { kind: "listOrEmpty", label: "Aufwärmsätze", isPlural: true, isOptional: true },
    sets: { kind: "list", label: "Arbeitssätze", isPlural: true },
    restSeconds: { kind: "zeroOrMore", label: "Pause" },
    note: { kind: "text", label: "Hinweis", isOptional: true },
  },
  "warmup:weightReps": weightReps,
  "warmup:reps": repsOnly,
  "warmup:distance": distance,
  "warmup:check": check,
  "warmup:hold": hold,
  "sets:weightReps": { ...setType, ...weightReps },
  "sets:reps": { ...setType, ...repsOnly },
  "sets:distance": { ...setType, ...distance },
  "sets:check": { ...setType, ...check },
  "sets:hold": { ...setType, ...hold },
  "weight:percent": { type: weightType, startValue, percent },
  "weight:startValue": { type: weightType, startValue, add },
  "weight:fixed": { type: weightType, kg: { kind: "positive", label: "Gewicht in kg" } },
  "weight:topSet": { type: weightType, percent },
  "weight:firstSet": { type: weightType, percent },
  "weight:bodyweight": {
    type: weightType,
    added: { kind: "nested", label: "Zusatzgewicht", isOptional: true },
  },
  "weight:open": { type: weightType },
  "added:open": { type: { ...weightType, kind: "addedType" } },
} satisfies Readonly<Record<string, Shape>>;

export type ShapeName = keyof typeof templateShapes;
