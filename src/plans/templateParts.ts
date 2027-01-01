import { type ShapeName, templateShapes } from "./templateShapes";

/** Eine Stelle der Datei mit eigener Form, z. B. eine Woche oder ein Satz. Der Inhalt ist ungeprüft. */
export type Part = {
  /** Für Menschen lesbar, z. B. „Woche 3, Tag 2, Kniebeuge“. Leer heißt: das Template selbst. */
  readonly place: string;
  readonly shape: ShapeName;
  readonly value: unknown;
  /** Nur bei Übungen im Training: die Art der Übung, wenn es sie gibt. */
  readonly exerciseKind?: string;
};

type ListRule = {
  readonly key: string;
  readonly shape: ShapeName;
  readonly label: string;
  /** Der Name des Eintrags steht mit in der Stelle. */
  readonly showsName: boolean;
};

const goals: ListRule = { key: "goals", shape: "goal", label: "Ziel", showsName: true };
const startValues: ListRule = {
  key: "startValues",
  shape: "startValue",
  label: "Startwert",
  showsName: true,
};
const exercises: ListRule = {
  key: "exercises",
  shape: "exercise",
  label: "Übung",
  showsName: true,
};
const weeks: ListRule = { key: "weeks", shape: "week", label: "Woche", showsName: false };
const workouts: ListRule = { key: "workouts", shape: "workout", label: "Tag", showsName: false };

/** Zerlegt die Datei in alle ihre Stellen. Was keine Liste ist, hat keine Einträge. */
export function listParts(value: unknown): readonly Part[] {
  const template = templatePart(value);
  const exerciseParts = listItems(template, exercises);
  const weekParts = listItems(template, weeks);
  const workoutParts = weekParts.flatMap((week) => listItems(week, workouts));
  const entryParts = workoutParts.flatMap((workout) => listEntries(workout, exerciseParts));
  const setParts = entryParts.flatMap(listSets);
  const weightParts = setParts.flatMap(listWeights);
  return [
    template,
    ...listItems(template, goals),
    ...listItems(template, startValues),
    ...exerciseParts,
    ...weekParts,
    ...workoutParts,
    ...entryParts,
    ...setParts,
    ...weightParts,
    ...weightParts.flatMap(listAddedWeights),
  ];
}

function templatePart(value: unknown): Part {
  return { place: "", shape: "template", value };
}

function listItems(parent: Part, rule: ListRule): readonly Part[] {
  const items = (parent.value as Record<string, unknown> | null | undefined)?.[rule.key];
  if (!Array.isArray(items)) return [];
  return items.map((value: { name?: unknown } | null, index) => {
    const number = `${rule.label} ${index + 1}`;
    const isNamed = rule.showsName && typeof value?.name === "string" && value.name !== "";
    const own = isNamed ? `${number} (${value.name})` : number;
    return { place: parent.place ? `${parent.place}, ${own}` : own, shape: rule.shape, value };
  });
}

/** Übungen eines Trainings heißen in der Stelle wie in der Liste der Übungen. */
function listEntries(workout: Part, exerciseParts: readonly Part[]): readonly Part[] {
  const entries = (workout.value as { exercises?: unknown } | null | undefined)?.exercises;
  if (!Array.isArray(entries)) return [];
  const known = exerciseParts.map(
    (part) => part.value as { id?: unknown; name?: unknown; kind?: unknown } | null,
  );
  return entries.map((value: { exercise?: unknown } | null, index) => {
    const id = value?.exercise;
    const exercise = typeof id === "string" ? known.find((entry) => entry?.id === id) : undefined;
    const label =
      typeof exercise?.name === "string" && exercise.name ? exercise.name : `Übung ${index + 1}`;
    return {
      place: `${workout.place}, ${label}`,
      shape: "entry",
      value,
      exerciseKind: typeof exercise?.kind === "string" ? exercise.kind : undefined,
    };
  });
}

/** Ohne bekannte Art der Übung lässt sich nicht sagen, was in einen Satz gehört. */
function listSets(entry: Part): readonly Part[] {
  const lists = entry.value as { warmup?: unknown; sets?: unknown } | null | undefined;
  return (["warmup", "sets"] as const).flatMap((key) => {
    const sets = lists?.[key];
    const shape = `${key}:${entry.exerciseKind}`;
    if (!Array.isArray(sets) || !Object.hasOwn(templateShapes, shape)) return [];
    const label = key === "warmup" ? "Aufwärmsatz" : "Satz";
    return sets.map((value: unknown, index) => ({
      place: `${entry.place}, ${label} ${index + 1}`,
      shape: shape as ShapeName,
      value,
    }));
  });
}

function listWeights(set: Part): readonly Part[] {
  const weight = (set.value as { weight?: unknown } | null | undefined)?.weight;
  // Wo die Art der Übung kein Gewicht erlaubt, ist schon das Feld selbst ein Fehler.
  if (weight === undefined || !Object.hasOwn(templateShapes[set.shape], "weight")) return [];
  const shape = `weight:${(weight as { type?: unknown } | null)?.type}`;
  const isKnown = Object.hasOwn(templateShapes, shape);
  return [
    {
      place: `${set.place}, Gewicht`,
      shape: isKnown ? (shape as ShapeName) : "weight:open",
      value: weight,
    },
  ];
}

function listAddedWeights(weight: Part): readonly Part[] {
  const added = (weight.value as { added?: unknown } | null | undefined)?.added;
  if (added === undefined || weight.shape !== "weight:bodyweight") return [];
  const type = (added as { type?: unknown } | null)?.type;
  const shape =
    type === "fixed" ? "weight:fixed" : type === "startValue" ? "weight:startValue" : "added:open";
  return [{ place: `${weight.place}, Zusatzgewicht`, shape, value: added }];
}
