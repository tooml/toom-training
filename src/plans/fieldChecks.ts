import type { Issue } from "./issue";
import type { Part } from "./templateParts";
import { type FieldKind, type FieldRule, type Shape, templateShapes } from "./templateShapes";

/** Ein Feld an einer Stelle der Datei, zusammen mit dem, was dort stehen soll. */
export type Field = {
  readonly place: string;
  readonly rule: FieldRule;
  readonly isPresent: boolean;
  readonly value: unknown;
};

const expectations: Readonly<Record<FieldKind, string>> = {
  format: "„toom-training-template“",
  version: "1",
  id: "Kleinbuchstaben, Ziffern und Bindestriche",
  text: "ein Text",
  link: "eine Adresse mit https://",
  idList: "eine Liste von IDs",
  list: "eine Liste mit mindestens einem Eintrag",
  listOrEmpty: "eine Liste",
  object: "Angaben in geschweiften Klammern",
  unit: "„kg“ oder „reps“",
  exerciseKind: "„weightReps“, „reps“, „distance“, „check“ oder „hold“",
  setType: "„normal“, „top“, „backoff“ oder „test“",
  weightType: "„percent“, „startValue“, „fixed“, „topSet“, „firstSet“ oder „bodyweight“",
  addedType: "„fixed“ oder „startValue“",
  boolean: "true oder false",
  count: "eine ganze Zahl ab 1",
  positive: "eine Zahl größer als 0",
  zeroOrMore: "eine Zahl ab 0",
  number: "eine Zahl",
  percent: "eine Zahl größer als 0 und höchstens 200",
  reps: "eine ganze Zahl ab 1, ein Bereich, „max“ oder ein Startwert mit „add“",
  rir: "eine Zahl ab 0 oder ein Bereich",
  guide: "eine Zahl größer als 0 oder ein Bereich",
  nested: "",
  unknown: "",
};

/** Alle Felder, die an der Stelle stehen sollen oder dort stehen, obwohl das Format sie nicht kennt. */
export function listFields(part: Part): readonly Field[] {
  const { place, value } = part;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return [{ place, rule: { kind: "object", label: "Eintrag" }, isPresent: true, value }];
  }
  const shape: Shape = templateShapes[part.shape];
  const known = Object.entries(shape).map(([key, rule]) => ({
    place,
    rule,
    isPresent: Object.hasOwn(value, key),
    value: (value as Record<string, unknown>)[key],
  }));
  if (part.shape.endsWith(":open")) return known;
  const unknown = Object.keys(value)
    .filter((key) => !Object.hasOwn(shape, key))
    .map((key) => ({
      place,
      rule: { kind: "unknown", label: key } as const,
      isPresent: true,
      value: undefined,
    }));
  return [...known, ...unknown];
}

export function checkField(field: Field): readonly Issue[] {
  const { rule, value } = field;
  const place = field.place || "Template";
  if (rule.kind === "unknown") return [{ place, text: `Unbekannte Angabe „${rule.label}“` }];
  if (!field.isPresent) {
    if (rule.isOptional) return [];
    return [{ place, text: `${rule.label} ${rule.isPlural ? "fehlen" : "fehlt"}` }];
  }

  const number = typeof value === "number" && Number.isFinite(value) ? value : Number.NaN;
  const text = typeof value === "string" ? value : "";
  const idPattern = /^[a-z0-9-]+$/;
  const isObject = typeof value === "object" && value !== null && !Array.isArray(value);
  const keys = isObject ? Object.keys(value).sort().join() : "";
  const range = value as { from: unknown; to: unknown };
  const isRange =
    keys === "from,to" &&
    Number.isFinite(range.from) &&
    Number.isFinite(range.to) &&
    (range.from as number) < (range.to as number);
  const from = isRange ? (range.from as number) : Number.NaN;
  const relative = value as { startValue: unknown; add: unknown };

  const isValid: Readonly<Record<Exclude<FieldKind, "unknown">, boolean>> = {
    format: value === "toom-training-template",
    version: value === 1,
    id: idPattern.test(text),
    text: text.trim() !== "",
    link: /^https:\/\/[^\s/]+\S*$/.test(text),
    idList:
      Array.isArray(value) &&
      value.every((entry) => typeof entry === "string" && idPattern.test(entry)),
    list: Array.isArray(value) && value.length > 0,
    listOrEmpty: Array.isArray(value),
    object: isObject,
    unit: ["kg", "reps"].includes(text),
    exerciseKind: ["weightReps", "reps", "distance", "check", "hold"].includes(text),
    setType: ["normal", "top", "backoff", "test"].includes(text),
    weightType: ["percent", "startValue", "fixed", "topSet", "firstSet", "bodyweight"].includes(
      text,
    ),
    addedType: ["fixed", "startValue"].includes(text),
    boolean: typeof value === "boolean",
    count: Number.isInteger(number) && number >= 1,
    positive: number > 0,
    zeroOrMore: number >= 0,
    number: !Number.isNaN(number),
    percent: number > 0 && number <= 200,
    reps:
      value === "max" ||
      (Number.isInteger(number) && number >= 1) ||
      (from >= 1 && Number.isInteger(from) && Number.isInteger(range.to)) ||
      (keys === "add,startValue" &&
        typeof relative.startValue === "string" &&
        idPattern.test(relative.startValue) &&
        Number.isInteger(relative.add)),
    rir: number >= 0 || from >= 0,
    guide: number > 0 || from > 0,
    nested: true,
  };
  if (isValid[rule.kind]) return [];
  const verb = rule.isPlural ? "sind" : "ist";
  return [{ place, text: `${rule.label} ${verb} falsch, erwartet: ${expectations[rule.kind]}` }];
}
