import { type AreaId, areaIdFromState, areas } from "./areas";
import { applyHistoryStep, readHistoryState } from "./browserHistory";
import { chooseHistoryStep } from "./historyStep";
import type { Navigation } from "./navigation";

export function readAreaId(): AreaId {
  const state = readHistoryState();
  return areaIdFromState(areas, state);
}

export function syncArea(navigation: Navigation): void {
  const areaId = readAreaId();
  navigation.show(areaId);
}

export function openArea(navigation: Navigation, target: AreaId): void {
  const step = chooseHistoryStep(navigation.state.areaId, target);
  applyHistoryStep(step, target);
  syncArea(navigation);
}
