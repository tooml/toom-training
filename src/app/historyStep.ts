import type { Route } from "./route";

/** Erst so viele Einträge zurück, dann den Eintrag dort ersetzen oder einen neuen anlegen. */
export type HistoryStep = {
  readonly back: number;
  readonly write: "nothing" | "push" | "replace";
};

/**
 * Der Verlauf ist immer: Heute, darüber höchstens ein Bereich, darüber dessen Unterseiten.
 * So führt Zurück von einer Unterseite zur Seite davor und von jedem Bereich direkt zu Heute.
 */
export function chooseHistoryStep(current: Route, target: Route): HistoryStep {
  const [currentDepth, targetDepth] = [current, target].map(
    (route) => (route.areaId === "today" ? 0 : 1) + route.pages.length,
  ) as [number, number];
  if (targetDepth > currentDepth) return { back: 0, write: "push" };
  // So sieht der Eintrag aus, der nach dem Zurückgehen oben liegt.
  const isBelowArea = current.areaId !== "today" && targetDepth === 0;
  const reached: Route = isBelowArea
    ? { areaId: "today", pages: [] }
    : { ...current, pages: current.pages.slice(0, target.pages.length) };
  const isThere =
    reached.areaId === target.areaId &&
    JSON.stringify(reached.pages) === JSON.stringify(target.pages);
  return { back: currentDepth - targetDepth, write: isThere ? "nothing" : "replace" };
}
