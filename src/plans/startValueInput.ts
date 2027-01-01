import type { StartValue, Template, Weight } from "../shared";

/** Was in den Feldern steht, nach ID des Startwerts. */
export type ValueTexts = Readonly<Record<string, string>>;

/** Startwerte, die nur als Zusatzgewicht dienen. Nur sie dürfen 0 sein. */
export function findAddedOnly(template: Template): ReadonlySet<string> {
  const weights = template.weeks
    .flatMap((week) => week.workouts)
    .flatMap((workout) => workout.exercises)
    .flatMap((entry) => [...(entry.warmup ?? []), ...entry.sets])
    .map((set) => set.weight)
    .filter((weight): weight is Weight => weight !== undefined);
  const added = weights.flatMap((weight) =>
    weight.type === "bodyweight" && weight.added?.type === "startValue"
      ? [weight.added.startValue]
      : [],
  );
  const others = new Set(
    weights.flatMap((weight) => ("startValue" in weight ? [weight.startValue] : [])),
  );
  return new Set(added.filter((id) => !others.has(id)));
}

/** Komma und Punkt gelten beide. Leer ergibt nichts, alles andere Unlesbare ist keine Zahl (NaN). */
export function readNumber(text: string | undefined): number | undefined {
  const trimmed = text?.trim() ?? "";
  if (!trimmed) return undefined;
  return /^\d+([.,]\d+)?$/.test(trimmed) ? Number(trimmed.replace(",", ".")) : Number.NaN;
}

export function numberText(value: number | undefined): string {
  return value === undefined ? "" : String(value).replace(".", ",");
}

/** Ein leerer Text heißt: in Ordnung. */
export function valueProblem(
  { id, later, unit }: StartValue,
  value: number | undefined,
  addedOnly: ReadonlySet<string>,
): string {
  if (value === undefined) return later ? "" : "Bitte ausfüllen.";
  if (Number.isNaN(value)) return "Bitte eine Zahl eingeben.";
  if (unit === "reps" && !Number.isInteger(value)) return "Bitte eine ganze Zahl eingeben.";
  return value > 0 || addedOnly.has(id) ? "" : "Der Wert muss über 0 liegen.";
}

export function findValueProblems(template: Template, texts: ValueTexts): readonly string[] {
  const addedOnly = findAddedOnly(template);
  const problems = template.startValues.map((entry) => problemOf(entry, texts, addedOnly));
  return withoutEmpty(problems);
}

function withoutEmpty(texts: readonly string[]): readonly string[] {
  return texts.filter(Boolean);
}

export function problemOf(
  entry: StartValue,
  texts: ValueTexts,
  addedOnly: ReadonlySet<string>,
): string {
  const value = readNumber(texts[entry.id]);
  return valueProblem(entry, value, addedOnly);
}

/** Nur für geprüfte Texte. Leere Felder fehlen im Ergebnis. */
export function readValues(
  template: Template,
  texts: ValueTexts,
): Readonly<Record<string, number>> {
  const values = template.startValues.map(({ id }) => readNumber(texts[id]));
  return collectValues(template.startValues, values);
}

function collectValues(
  startValues: readonly StartValue[],
  values: readonly (number | undefined)[],
): Readonly<Record<string, number>> {
  return Object.fromEntries(
    startValues.flatMap(({ id }, index) => {
      const value = values[index];
      return value === undefined ? [] : [[id, value] as const];
    }),
  );
}

export function toValueMap(values: Readonly<Record<string, number>>): ReadonlyMap<string, number> {
  return new Map(Object.entries(values));
}

export function textsOf(values: ReadonlyMap<string, number>): ValueTexts {
  return convertValues(values, numberText);
}

function convertValues(
  values: ReadonlyMap<string, number>,
  convert: (value: number) => string,
): ValueTexts {
  return Object.fromEntries([...values].map(([id, value]) => [id, convert(value)]));
}

/** Ein Schritt nach oben oder unten. Was danach nicht erlaubt wäre, ändert nichts. */
export function stepValue(
  { id, unit }: StartValue,
  value: number | undefined,
  direction: 1 | -1,
  addedOnly: ReadonlySet<string>,
): number | undefined {
  const size = unit === "kg" ? 2.5 : 1;
  const next = Number(((value ?? 0) + direction * size).toFixed(6));
  return next > 0 || (next === 0 && addedOnly.has(id)) ? next : value;
}

export function steppedText(
  entry: StartValue,
  text: string | undefined,
  direction: 1 | -1,
  addedOnly: ReadonlySet<string>,
): string {
  const value = readNumber(text);
  const next = stepValue(entry, value, direction, addedOnly);
  return keepUnreadable(text, next, numberText(next));
}

/** Was sich nicht lesen lässt, bleibt zum Korrigieren stehen. */
function keepUnreadable(
  text: string | undefined,
  value: number | undefined,
  next: string,
): string {
  return Number.isNaN(value) ? (text ?? "") : next;
}

export type ValueFieldView = {
  readonly inputId: string;
  readonly lowerLabel: string;
  readonly raiseLabel: string;
  readonly label: string;
  readonly hint: string;
  readonly text: string;
  readonly problem: string;
};

export function valueFieldView(
  { id, name, unit, later, guide }: StartValue,
  text: string | undefined,
  problem: string,
  showsProblem: boolean,
): ValueFieldView {
  const range = typeof guide === "object" ? `${guide.from}–${guide.to}` : guide;
  const hints = [
    later ? "Darf leer bleiben, der Wert wird erst im Training gefunden." : "",
    range === undefined ? "" : `Richtwert ${range}`.replaceAll(".", ","),
  ];
  return {
    inputId: `value-${id}`,
    lowerLabel: `${name} verringern`,
    raiseLabel: `${name} erhöhen`,
    label: `${name} (${unit === "kg" ? "kg" : "Wiederholungen"})`,
    hint: hints.filter(Boolean).join(" "),
    text: text ?? "",
    problem: showsProblem ? problem : "",
  };
}
