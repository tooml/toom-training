import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createTraveler } from "./browserHistory";
import type { Navigation } from "./navigation";
import { areaRoute, type Route } from "./route";
import { closePage, openArea, openPage, readRoute, syncRoute } from "./routeHistory";

/** Ein Verlauf wie im Browser: Zurückgehen wirkt erst später und meldet sich mit „popstate“. */
function fakeBrowser() {
  const target = new EventTarget();
  let entries: unknown[] = [null];
  let index = 0;
  const go = (delta: number) => {
    setTimeout(() => {
      index += delta;
      if (index >= 0) target.dispatchEvent(new Event("popstate"));
    });
  };
  return {
    window: target,
    history: {
      get state() {
        return entries[index];
      },
      go,
      pushState: (state: unknown) => {
        entries = [...entries.slice(0, index + 1), structuredClone(state)];
        index += 1;
      },
      replaceState: (state: unknown) => {
        entries[index] = structuredClone(state);
      },
    },
    position: () => index,
  };
}

const page = { kind: "template", templateId: "a" } as const;
let browser: ReturnType<typeof fakeBrowser>;
let shown: Route;
let navigation: Navigation;

beforeEach(() => {
  browser = fakeBrowser();
  vi.stubGlobal("window", browser.window);
  vi.stubGlobal("history", browser.history);
  shown = areaRoute("today");
  navigation = {
    state: shown,
    show: (route) => {
      shown = route;
    },
    travel: createTraveler(),
  };
  browser.window.addEventListener("popstate", () => syncRoute(navigation));
});

afterEach(() => vi.unstubAllGlobals());

async function pressBack() {
  browser.history.go(-1);
  await new Promise((resolve) => setTimeout(resolve, 5));
}

test("Zurück führt von der Unterseite zum Bereich und dann zu Heute", async () => {
  await openArea(navigation, "plans");
  await openPage(navigation, page);
  expect(shown).toEqual({ areaId: "plans", pages: [page] });
  await pressBack();
  expect(shown).toEqual(areaRoute("plans"));
  await pressBack();
  expect(shown).toEqual(areaRoute("today"));
});

test("Von einer Unterseite in einen anderen Bereich führt Zurück direkt zu Heute", async () => {
  await openArea(navigation, "plans");
  await openPage(navigation, page);
  await openArea(navigation, "more");
  expect(shown).toEqual(areaRoute("more"));
  await pressBack();
  expect(shown).toEqual(areaRoute("today"));
  expect(browser.position()).toBe(0);
});

test("Schließen führt zum Bereich und lässt keinen Eintrag übrig", async () => {
  await openArea(navigation, "plans");
  await openPage(navigation, page);
  await closePage(navigation);
  expect(shown).toEqual(areaRoute("plans"));
  expect(browser.position()).toBe(1);
});

test("Nach dem Neuladen bleibt die Unterseite offen", async () => {
  await openArea(navigation, "plans");
  await openPage(navigation, page);
  expect(readRoute()).toEqual({ areaId: "plans", pages: [page] });
});

test("Ein doppelter Tipp auf Heute verlässt die App nicht", async () => {
  await openArea(navigation, "plans");
  await openPage(navigation, page);
  await Promise.all([openArea(navigation, "today"), openArea(navigation, "today")]);
  await new Promise((resolve) => setTimeout(resolve, 5));
  expect(browser.position()).toBe(0);
  expect(shown).toEqual(areaRoute("today"));
});
