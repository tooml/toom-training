import type { Exercise, Template } from "./template";

/** Alles, was die App speichert und sichert. Übungen gibt es nur einmal, über alle Templates hinweg. */
export type AppContent = {
  readonly templates: readonly Template[];
  readonly exercises: readonly Exercise[];
};

export const emptyContent: AppContent = { templates: [], exercises: [] };
