import type { PlannedSet, StartValue } from "../shared";
import type { CalculatedSet } from "./calculateWorkout";
import type { Load } from "./load";
import type { Amount } from "./setText";

const numbers = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6, useGrouping: false });

/** Richtwerte nach ID des Startwerts, z. B. „ (Richtwert 20–30 kg)“. Ohne Richtwert ein leerer Text. */
export type Guides = ReadonlyMap<string, string>;

export function collectGuides(startValues: readonly StartValue[]): Guides {
  const units = { kg: " kg", reps: "" } as const;
  return new Map(
    startValues.map(({ id, unit, guide }) => {
      if (guide === undefined) return [id, ""];
      const value =
        typeof guide === "number"
          ? numbers.format(guide)
          : `${numbers.format(guide.from)}–${numbers.format(guide.to)}`;
      return [id, ` (Richtwert ${value}${units[unit]})`];
    }),
  );
}

/** Steht das Gewicht noch nicht fest, zählt die Vorgabe aus dem Template. */
export function loadText(load: Load, requirement: string, guides: Guides): string {
  switch (load.kind) {
    case "free":
      return "";
    case "bodyweight":
      return "Körpergewicht";
    case "relative":
      return requirement;
    case "missing": {
      const text = `Startgewicht finden${guides.get(load.startValue) ?? ""}`;
      return load.isAdded ? `Körpergewicht, ${text}` : text;
    }
    case "weight":
      return `${numbers.format(load.kg)} kg`;
    case "added":
      return load.kg === 0
        ? "Körpergewicht ohne Zusatzgewicht"
        : `Körpergewicht + ${numbers.format(load.kg)} kg`;
  }
}

/** Der Satz mit ausgerechneten Wiederholungen, soweit sie feststehen. */
export function withReps({ set, reps }: CalculatedSet): PlannedSet {
  return reps === undefined || (typeof reps === "object" && "missing" in reps)
    ? set
    : { ...set, reps };
}

export function openRepsAmount(
  { set, reps }: CalculatedSet,
  amount: Amount,
  guides: Guides,
): Amount {
  if (typeof reps !== "object" || !("missing" in reps)) return amount;
  const side = set.perSide ? " je Seite" : "";
  const text = `Startwert finden${guides.get(reps.missing) ?? ""}${side}`;
  return { short: text, long: text };
}
