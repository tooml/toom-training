import type { Range, Reps } from "../shared";

/** `missing` nennt den Startwert, der noch gefunden werden muss. */
export type CalculatedReps = number | Range | "max" | { readonly missing: string } | undefined;

export function calculateReps(
  reps: Reps | undefined,
  startValues: ReadonlyMap<string, number>,
): CalculatedReps {
  if (typeof reps !== "object" || !("startValue" in reps)) return reps;
  const value = startValues.get(reps.startValue);
  return value === undefined ? { missing: reps.startValue } : Math.max(1, value + reps.add);
}
