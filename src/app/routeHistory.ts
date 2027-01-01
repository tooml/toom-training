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

/** Setzt eine Seite an die Stelle der obersten. Zurück führt dann zur Seite darunter. */
export async function replacePage(navigation: Navigation, page: Page): Promise<void> {
  const current = readRoute();
  const below = routeWithoutPage(current);
  const target = routeWithPage(below, page);
  await openRoute(navigation, target);
}

/** Öffnet die Übung des Entwurfs. Zurück führt von ihr zum Editor. */
export async function openDraftEntry(navigation: Navigation): Promise<void> {
  await openPage(navigation, { kind: "editTemplate" });
  await openPage(navigation, { kind: "editEntry" });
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
