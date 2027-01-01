import { type AreaId, areas } from "./areas";
import { readHistoryState } from "./browserHistory";
import { chooseHistoryStep } from "./historyStep";
import type { Navigation } from "./navigation";
import {
  areaRoute,
  type Page,
  type Route,
  routeFromState,
  routeWithoutPage,
  routeWithPage,
} from "./route";

export function readRoute(): Route {
  const state = readHistoryState();
  return routeFromState(areas, state);
}

export function syncRoute(navigation: Navigation): void {
  const route = readRoute();
  navigation.show(route);
}

export async function openArea(navigation: Navigation, areaId: AreaId): Promise<void> {
  const target = areaRoute(areaId);
  await openRoute(navigation, target);
}

export async function openPage(navigation: Navigation, page: Page): Promise<void> {
  const current = readRoute();
  const target = routeWithPage(current, page);
  await openRoute(navigation, target);
}

/** Schließt die oberste Unterseite. */
export async function closePage(navigation: Navigation): Promise<void> {
  const current = readRoute();
  const target = routeWithoutPage(current);
  await openRoute(navigation, target);
}

async function openRoute(navigation: Navigation, target: Route): Promise<void> {
  const current = readRoute();
  const step = chooseHistoryStep(current, target);
  await navigation.travel(step, target);
  syncRoute(navigation);
}
