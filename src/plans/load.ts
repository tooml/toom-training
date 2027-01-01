import type { Weight } from "../shared";

/** Was sich ohne Gewicht in kg sagen lässt. */
type OpenLoad =
  /** Das Template gibt kein Gewicht vor. */
  | { readonly kind: "free" }
  /** Körpergewicht, ein Zusatz ist nicht vorgesehen. */
  | { readonly kind: "bodyweight" }
  /** Dieser Startwert muss noch gefunden werden. */
  | { readonly kind: "missing"; readonly startValue: string; readonly isAdded: boolean }
  /** Prozent von etwas, das noch nicht feststeht. Es bleibt bei der Vorgabe. */
  | {
      readonly kind: "relative";
      readonly to: "topSet" | "firstSet" | "startValue";
      readonly percent: number;
    };

/** Gewicht eines Satzes. Bei `added` ist es das Zusatzgewicht, 0 heißt ohne. */
export type Load = OpenLoad | { readonly kind: "weight" | "added"; readonly kg: number };

/** Noch ungerundet. Feste kg bleiben, wie sie in der Datei stehen. */
export type RawLoad =
  | OpenLoad
  | { readonly kind: "weight" | "added"; readonly kg: number; readonly isFixed: boolean };

/** Gewichte anderer Sätze derselben Übung, soweit sie feststehen. */
export type Anchors = {
  readonly topSetKg: number | undefined;
  readonly firstSetKg: number | undefined;
};

export function findRawLoad(
  weight: Weight | undefined,
  startValues: ReadonlyMap<string, number>,
  anchors: Anchors,
): RawLoad {
  if (!weight) return { kind: "free" };
  if (weight.type === "topSet" || weight.type === "firstSet") {
    const { type: to, percent } = weight;
    const anchor = to === "topSet" ? anchors.topSetKg : anchors.firstSetKg;
    return anchor === undefined
      ? { kind: "relative", to, percent }
      : { kind: "weight", kg: (anchor * percent) / 100, isFixed: false };
  }
  const isAdded = weight.type === "bodyweight";
  const source = isAdded ? weight.added : weight;
  if (!source) return { kind: "bodyweight" };
  const kind = isAdded ? "added" : "weight";
  if (source.type === "fixed") return { kind, kg: source.kg, isFixed: true };
  const value = startValues.get(source.startValue);
  if (value === undefined) {
    return source.type === "percent"
      ? { kind: "relative", to: "startValue", percent: source.percent }
      : { kind: "missing", startValue: source.startValue, isAdded };
  }
  const kg = source.type === "percent" ? (value * source.percent) / 100 : value + source.add;
  return { kind, kg, isFixed: false };
}

/** Rundet auf den nächsten Gewichtsschritt, genau in der Mitte nach oben. */
export function roundLoad(raw: RawLoad, weightStep: number): Load {
  if (raw.kind !== "weight" && raw.kind !== "added") return raw;
  const { kind, kg, isFixed } = raw;
  if (isFixed) return { kind, kg };
  // Der Computer rechnet Kommazahlen leicht daneben, 0,35 : 0,1 ergibt etwa 3,4999999.
  const tolerance = 1e-9;
  const fewestSteps = kind === "added" ? 0 : 1;
  const steps = Math.max(fewestSteps, Math.floor(kg / weightStep + 0.5 + tolerance));
  return { kind, kg: Number((steps * weightStep).toFixed(6)) };
}
