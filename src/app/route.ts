import type { Area, AreaId } from "./areas";

/** Eine Unterseite, die über einem Bereich liegt. */
export type Page =
  | { readonly kind: "importTemplate" }
  /** Der Entwurf selbst liegt nicht im Verlauf, es gibt höchstens einen. */
  | { readonly kind: "newTemplate" | "editTemplate" | "editEntry" }
  | { readonly kind: "pickExercise"; readonly workoutIndex: number }
  | { readonly kind: "template"; readonly templateId: string }
  | { readonly kind: "startPlan"; readonly templateId: string }
  | { readonly kind: "plan"; readonly planId: string }
  | { readonly kind: "startValues"; readonly planId: string };

/** Wo man in der App ist: der Bereich und die darüber geöffneten Unterseiten, die oberste zuletzt. */
export type Route = {
  readonly areaId: AreaId;
  readonly pages: readonly Page[];
};

export function areaRoute(areaId: AreaId): Route {
  return { areaId, pages: [] };
}

export function routeWithPage(route: Route, page: Page): Route {
  return { ...route, pages: [...route.pages, page] };
}

export function routeWithoutPage(route: Route): Route {
  return { ...route, pages: route.pages.slice(0, -1) };
}

/** Ohne Unterseite ist der Bereich selbst zu sehen. */
export function topPageKind(route: Route): Page["kind"] | "area" {
  return route.pages.at(-1)?.kind ?? "area";
}

/** Leer, wenn es auf der Seite um kein Template geht. */
export function openTemplateId(route: Route): string {
  const page = route.pages.at(-1);
  return page && "templateId" in page ? page.templateId : "";
}

/** Leer, wenn es auf der Seite um keinen Plan geht. */
export function openPlanId(route: Route): string {
  const page = route.pages.at(-1);
  return page && "planId" in page ? page.planId : "";
}

/** Das Training, das eine neue Übung bekommt. */
export function openWorkoutIndex(route: Route): number {
  const page = route.pages.at(-1);
  return page && "workoutIndex" in page ? page.workoutIndex : 0;
}

/** Ohne gültigen Eintrag, also bei einem neuen Start, gilt Heute. */
export function routeFromState(list: readonly Area[], state: unknown): Route {
  const saved = state as { areaId?: unknown; pages?: unknown } | null | undefined;
  const area = list.find((entry) => entry.id === saved?.areaId);
  if (!area) return { areaId: "today", pages: [] };
  const pages: readonly unknown[] = Array.isArray(saved?.pages) ? saved.pages : [];
  const areKnown = pages.every((value) => {
    const page = value as Readonly<Record<string, unknown>> | null;
    switch (page?.kind) {
      case "importTemplate":
      case "newTemplate":
      case "editTemplate":
      case "editEntry":
        return true;
      case "pickExercise":
        return Number.isInteger(page.workoutIndex);
      case "template":
      case "startPlan":
        return typeof page.templateId === "string";
      case "plan":
      case "startValues":
        return typeof page.planId === "string";
      default:
        return false;
    }
  });
  return { areaId: area.id, pages: areKnown ? (pages as readonly Page[]) : [] };
}
