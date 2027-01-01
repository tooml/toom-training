import type { Area, AreaId } from "./areas";

/** Eine Unterseite, die über einem Bereich liegt. */
export type Page =
  | { readonly kind: "importTemplate" }
  | { readonly kind: "template"; readonly templateId: string };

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

/** Leer, wenn gerade kein Template offen ist. */
export function openTemplateId(route: Route): string {
  const page = route.pages.at(-1);
  return page?.kind === "template" ? page.templateId : "";
}

/** Ohne gültigen Eintrag, also bei einem neuen Start, gilt Heute. */
export function routeFromState(list: readonly Area[], state: unknown): Route {
  const saved = state as { areaId?: unknown; pages?: unknown } | null | undefined;
  const area = list.find((entry) => entry.id === saved?.areaId);
  if (!area) return { areaId: "today", pages: [] };
  const pages: readonly unknown[] = Array.isArray(saved?.pages) ? saved.pages : [];
  const areKnown = pages.every((value) => {
    const page = value as { kind?: unknown; templateId?: unknown } | null;
    return (
      page?.kind === "importTemplate" ||
      (page?.kind === "template" && typeof page.templateId === "string")
    );
  });
  return { areaId: area.id, pages: areKnown ? (pages as readonly Page[]) : [] };
}
