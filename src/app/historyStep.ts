import type { AreaId } from "./areas";

export type HistoryStep = "stay" | "push" | "replace" | "back";

/** Hält höchstens einen Verlaufseintrag über Heute, damit Zurück direkt dorthin führt. */
export function chooseHistoryStep(current: AreaId, target: AreaId): HistoryStep {
  if (current === target) return "stay";
  if (target === "today") return "back";
  if (current === "today") return "push";
  return "replace";
}
