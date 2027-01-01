import { createSignal, flush } from "solid-js";
import type { TemplateDraft } from "./draft";

export type DraftStore = {
  /** Für die Anzeige, reagiert auf Änderungen. */
  readonly read: () => TemplateDraft | undefined;
  /** Leer, solange sich der Entwurf merken lässt. */
  readonly problem: () => string;
  /** Ohne Entwurf wird der bisherige verworfen. */
  readonly write: (draft: TemplateDraft | undefined) => void;
};

export function createDraftStore(
  initial: TemplateDraft | undefined,
  remember: (draft: TemplateDraft | undefined) => string,
): DraftStore {
  const [draft, setDraft] = createSignal<TemplateDraft | undefined>(initial);
  const [problem, setProblem] = createSignal("");
  return {
    read: draft,
    problem,
    write: (next) => {
      setDraft(() => next);
      setProblem(remember(next));
      // Ohne flush läse read() bis zum nächsten Microtask noch den alten Stand.
      flush();
    },
  };
}
