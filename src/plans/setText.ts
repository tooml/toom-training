import type { ExerciseKind, PlannedSet, Range, Weight } from "../shared";

/** Namen zum Anzeigen, nach ID. */
export type Names = {
  readonly exercises: ReadonlyMap<string, string>;
  readonly kinds: ReadonlyMap<string, ExerciseKind>;
  readonly startValues: ReadonlyMap<string, string>;
};

const numbers = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 10, useGrouping: false });

/** Ohne Zeitangabe ein leerer Text. */
export function secondsText(seconds: number | undefined): string {
  if (seconds === undefined) return "";
  if (seconds < 60 || !Number.isInteger(seconds)) return `${numbers.format(seconds)} s`;
  const rest = seconds % 60;
  const minutes = Math.floor(seconds / 60);
  return rest === 0 ? `${minutes} min` : `${minutes}:${String(rest).padStart(2, "0")} min`;
}

export function restText(duration: string): string {
  return duration === "0 s" ? "Ohne Pause" : `Pause: ${duration}`;
}

export function rirText(rir: number | Range | undefined): string {
  if (rir === undefined) return "";
  if (typeof rir === "number") return `RIR ${numbers.format(rir)}`;
  return `RIR ${numbers.format(rir.from)}–${numbers.format(rir.to)}`;
}

/** Was in einem Satz zu tun ist, kurz wie „5“ und ausführlich wie „5 Wiederholungen je Seite“. */
export type Amount = { readonly short: string; readonly long: string };

export function amountText(set: PlannedSet, names: Names, duration: string): Amount {
  const { reps, meters, heightCm } = set;
  const side = set.perSide ? " je Seite" : "";
  const height = heightCm === undefined ? "" : `, Höhe ${numbers.format(heightCm)} cm`;
  if (meters !== undefined) {
    const text = `${numbers.format(meters)} m${side}`;
    return { short: text, long: text };
  }
  if (reps === undefined) return { short: `${duration}${side}`, long: `${duration}${side}` };
  if (reps === "max") {
    return { short: `max${side}`, long: `so viele wie möglich${side}${height}` };
  }
  if (typeof reps === "object" && "startValue" in reps) {
    const sign = reps.add < 0 ? "−" : "+";
    const change = reps.add === 0 ? "" : ` ${sign} ${Math.abs(reps.add)}`;
    const text = `${names.startValues.get(reps.startValue)}${change}`;
    return { short: `${text}${side}`, long: `${text} Wiederholungen${side}${height}` };
  }
  const count = typeof reps === "number" ? `${reps}` : `${reps.from}–${reps.to}`;
  const unit = reps === 1 ? "Wiederholung" : "Wiederholungen";
  return { short: `${count}${side}`, long: `${count} ${unit}${side}${height}` };
}

/** Ohne Vorgabe ein leerer Text. */
export function weightText(weight: Weight | undefined, names: Names): string {
  if (!weight) return "";
  if (weight.type === "percent") {
    return `${numbers.format(weight.percent)} % von ${names.startValues.get(weight.startValue)}`;
  }
  if (weight.type === "topSet") return `${numbers.format(weight.percent)} % vom Topsatz`;
  if (weight.type === "firstSet") {
    return `${numbers.format(weight.percent)} % vom ersten Arbeitssatz`;
  }
  const base = weight.type === "bodyweight" ? weight.added : weight;
  const prefix = weight.type === "bodyweight" ? "Körpergewicht" : "";
  if (!base) return prefix;
  const joined = prefix ? `${prefix} + ` : "";
  if (base.type === "fixed") return `${joined}${numbers.format(base.kg)} kg`;
  const sign = base.add < 0 ? "−" : "+";
  const change = base.add === 0 ? "" : ` ${sign} ${numbers.format(Math.abs(base.add))} kg`;
  return `${joined}${names.startValues.get(base.startValue)}${change}`;
}

/** In der Kurzvorgabe reicht der Prozentwert, der volle Text steht bei den Sätzen. */
export function shortWeightText(weight: Weight | undefined, full: string): string {
  return weight?.type === "percent" ? `${numbers.format(weight.percent)} %` : full;
}
