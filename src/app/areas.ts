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
  return id === "today" || id === "progress";
}

export function showsPlans(id: AreaId): boolean {
  return id === "plans";
}

export function showsBackup(id: AreaId): boolean {
  return id === "more";
}

export function showsVersion(id: AreaId): boolean {
  return id === "more";
}
