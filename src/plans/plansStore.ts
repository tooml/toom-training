import { createContext, createStore, flush, snapshot, useContext } from "solid-js";
import type { AppContent } from "../shared";
import type { DraftStore } from "./editor/draftStore";
import type { ImportState } from "./importState";

/** Zugang zu den gespeicherten Templates und Übungen. */
export type Library = {
  /** Für die Anzeige, reagiert auf Änderungen. */
  readonly content: () => AppContent;
  /** Ein leerer Text heißt: gespeichert. Sonst steht dort, woran es lag. */
  readonly edit: (change: (content: AppContent) => AppContent) => Promise<string>;
};

export type Plans = {
  readonly library: Library;
  /** Das Template, das gerade bearbeitet wird. */
  readonly drafts: DraftStore;
  /** Für die Anzeige, reagiert auf Änderungen. */
  readonly state: ImportState;
  /** Der Stand in diesem Moment, als einfache Werte. */
  readonly current: () => ImportState;
  readonly update: (patch: Partial<ImportState>) => void;
};

type Draft = { -readonly [Key in keyof ImportState]: ImportState[Key] };

export const PlansContext = createContext<Plans>();

export function createPlansStore(
  initial: ImportState,
  library: Library,
  drafts: DraftStore,
): Plans {
  const [state, setState] = createStore<Draft>({ ...initial });
  return {
    library,
    drafts,
    state,
    current: () => snapshot(state),
    update: (patch) => {
      setState((draft) => {
        Object.assign(draft, patch);
      });
      // Ohne flush läse current() bis zum nächsten Microtask noch den alten Stand.
      flush();
    },
  };
}

export function usePlans(): Plans {
  return useContext(PlansContext);
}
