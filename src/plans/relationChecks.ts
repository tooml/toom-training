import type { Issue } from "./issue";
import type { Exercise, Reps, StartValue, Weight, Workout, WorkoutExercise } from "./template";
import type { Part } from "./templateParts";

/** Zusammenhänge prüft die App erst, wenn jedes Feld für sich stimmt. */
export function soundParts(
  parts: readonly Part[],
  fieldIssues: readonly Issue[],
): readonly Part[] {
  return fieldIssues.length > 0 ? [] : parts;
}

export function findDuplicateIds(parts: readonly Part[]): readonly Issue[] {
  const seen = new Set<string>();
  return parts.flatMap(({ place, shape, value }) => {
    if (shape !== "exercise" && shape !== "startValue") return [];
    const { id } = value as Exercise | StartValue;
    const key = `${shape}:${id}`;
    if (seen.has(key)) return [{ place, text: `Die ID „${id}“ gibt es schon` }];
    seen.add(key);
    return [];
  });
}

export function findMissingExercises(parts: readonly Part[]): readonly Issue[] {
  const ids = new Set(
    parts.filter((part) => part.shape === "exercise").map((part) => (part.value as Exercise).id),
  );
  return parts.flatMap(({ place, shape, value }) => {
    const used =
      shape === "entry"
        ? [(value as WorkoutExercise).exercise]
        : shape === "exercise"
          ? ((value as Exercise).alternatives ?? [])
          : [];
    return used
      .filter((id) => !ids.has(id))
      .map((id) => ({ place, text: `Die Übung „${id}“ fehlt in der Liste der Übungen` }));
  });
}

export function findWrongStartValues(parts: readonly Part[]): readonly Issue[] {
  const units = new Map(
    parts
      .filter((part) => part.shape === "startValue")
      .map((part) => part.value as StartValue)
      .map((entry) => [entry.id, entry.unit] as const),
  );
  return parts.flatMap(({ place, shape, value }) => {
    const isWeight = shape.startsWith("weight:");
    const reps = (value as { reps?: Reps }).reps;
    const source = isWeight ? (value as Weight) : typeof reps === "object" ? reps : undefined;
    if (!source || !("startValue" in source)) return [];
    const wanted = isWeight ? "kg" : "reps";
    const unit = units.get(source.startValue);
    if (unit === wanted) return [];
    const text = unit
      ? `Der Startwert „${source.startValue}“ braucht hier die Einheit „${wanted}“`
      : `Der Startwert „${source.startValue}“ fehlt in der Liste der Startwerte`;
    return [{ place, text }];
  });
}

/** Angaben, die nur zusammen mit einer anderen Sinn ergeben. */
export function findMisplacedFields(parts: readonly Part[]): readonly Issue[] {
  return parts.flatMap(({ place, shape, value }) => {
    if (shape === "startValue") {
      const { guide, later } = value as StartValue;
      const isWrong = guide !== undefined && !later;
      return isWrong ? [{ place, text: "Ein Richtwert geht nur zusammen mit „later“" }] : [];
    }
    if (shape === "exercise") {
      const { weightStep, kind } = value as Exercise;
      const isWrong = weightStep !== undefined && kind !== "weightReps" && kind !== "distance";
      return isWrong ? [{ place, text: "Diese Art hat keinen Gewichtsschritt" }] : [];
    }
    return [];
  });
}

export function findWrongPairs(parts: readonly Part[]): readonly Issue[] {
  return parts.flatMap(({ place, shape, value }) => {
    if (shape !== "workout") return [];
    const names = (value as Workout).exercises.map((entry) => entry.pair);
    return [...new Set(names)].flatMap((name) => {
      if (name === undefined) return [];
      const isPair =
        names.filter((entry) => entry === name).length === 2 &&
        names.lastIndexOf(name) - names.indexOf(name) === 1;
      const text = `Zum Wechsel „${name}“ gehören genau zwei Übungen direkt nacheinander`;
      return isPair ? [] : [{ place, text }];
    });
  });
}

/** Gewichte, die sich auf einen anderen Satz derselben Übung beziehen. */
export function findWrongSetReferences(parts: readonly Part[]): readonly Issue[] {
  return parts.flatMap(({ place, shape, value }) => {
    if (shape !== "entry") return [];
    const { warmup = [], sets } = value as WorkoutExercise;
    const warmupIssues = warmup.flatMap((set, index) => {
      const at = `${place}, Aufwärmsatz ${index + 1}, Gewicht`;
      if (set.weight?.type === "topSet") {
        return [{ place: at, text: "Davor steht kein Topsatz" }];
      }
      return set.weight?.type === "firstSet" && sets[0]?.weight?.type === "bodyweight"
        ? [{ place: at, text: "Prozent vom ersten Satz geht nicht bei Körpergewicht" }]
        : [];
    });
    const setIssues = sets.flatMap((set, index) => {
      const at = `${place}, Satz ${index + 1}, Gewicht`;
      if (set.weight?.type === "firstSet") {
        return [{ place: at, text: "Prozent vom ersten Satz geht nur bei Aufwärmsätzen" }];
      }
      if (set.weight?.type !== "topSet") return [];
      const topSet = sets.slice(0, index).findLast((entry) => entry.type === "top");
      if (!topSet) return [{ place: at, text: "Davor steht kein Topsatz" }];
      return topSet.weight?.type === "bodyweight"
        ? [{ place: at, text: "Prozent vom Topsatz geht nicht bei Körpergewicht" }]
        : [];
    });
    return [...warmupIssues, ...setIssues];
  });
}
