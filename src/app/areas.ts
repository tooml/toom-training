export type AreaId = "today" | "plans" | "progress" | "more";

export type Area = {
  readonly id: AreaId;
  readonly title: string;
};

export const areas: readonly Area[] = [
  { id: "today", title: "Heute" },
  { id: "plans", title: "Pläne" },
  { id: "progress", title: "Fortschritt" },
  { id: "more", title: "Mehr" },
];

export function findArea(list: readonly Area[], id: AreaId): Area {
  const area = list.find((entry) => entry.id === id);
  if (!area) {
    throw new Error(`Bereich ${id} fehlt`);
  }
  return area;
}

export function isEmptyArea(id: AreaId): boolean {
  return id !== "more";
}

export function showsFolderTest(id: AreaId): boolean {
  return id === "more";
}

export function showsVersion(id: AreaId): boolean {
  return id === "more";
}

/** Ohne gültigen Eintrag, also bei einem neuen Start, gilt Heute. */
export function areaIdFromState(list: readonly Area[], state: unknown): AreaId {
  const saved = (state as { areaId?: unknown } | null | undefined)?.areaId;
  return list.find((area) => area.id === saved)?.id ?? "today";
}
