import { onSettled } from "solid-js";
import type { AreaId } from "./areas";
import type { HistoryStep } from "./historyStep";

export function applyHistoryStep(step: HistoryStep, areaId: AreaId): void {
  switch (step) {
    case "push":
      history.pushState({ areaId }, "");
      break;
    case "replace":
      history.replaceState({ areaId }, "");
      break;
    case "back":
      history.back();
      break;
    case "stay":
      break;
  }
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
