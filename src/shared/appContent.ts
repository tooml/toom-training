import type { Plan } from "./plan";
import type { Exercise, Template } from "./template";

/** Alles, was die App speichert und sichert. Übungen gibt es nur einmal, über alle Templates hinweg. */
export type AppContent = {
  readonly templates: readonly Template[];
  readonly exercises: readonly Exercise[];
  /** In der Reihenfolge, in der sie gestartet wurden. Höchstens einer läuft. */
  readonly plans: readonly Plan[];
};

export const emptyContent: AppContent = { templates: [], exercises: [], plans: [] };
