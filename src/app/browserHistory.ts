import { onSettled } from "solid-js";
import type { HistoryStep } from "./historyStep";
import type { Route } from "./route";

export type Traveler = (step: HistoryStep, route: Route) => Promise<void>;

/**
 * Bewegt den Verlauf des Browsers. Zurückgehen dauert einen Moment. Was in dieser Zeit getippt wird,
 * zählt nicht, sonst ginge ein doppelter Tipp zu weit zurück und verließe die App.
 */
export function createTraveler(): Traveler {
  let isMoving = false;
  return async (step, route) => {
    if (isMoving) return;
    isMoving = true;
    try {
      if (step.back > 0) {
        await new Promise<void>((resolve) => {
          const timeout = setTimeout(resolve, 1_000);
          window.addEventListener(
            "popstate",
            () => {
              clearTimeout(timeout);
              resolve();
            },
            { once: true },
          );
          history.go(-step.back);
        });
      }
      if (step.write === "push") history.pushState(route, "");
      if (step.write === "replace") history.replaceState(route, "");
    } finally {
      isMoving = false;
    }
  };
}

export function readHistoryState(): unknown {
  return history.state;
}

export function onHistoryChange(listener: () => void): void {
  onSettled(() => {
    window.addEventListener("popstate", listener);
    return () => window.removeEventListener("popstate", listener);
  });
}
