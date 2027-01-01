import { recallDraft, rememberDraft } from "./editor/draftMemory";
import { createDraftStore } from "./editor/draftStore";
import { initialImport } from "./importState";
import { createPlansStore, type Library, type Plans } from "./plansStore";

export function createPlans(library: Library): Plans {
  const draft = recallDraft();
  const drafts = createDraftStore(draft, rememberDraft);
  return createPlansStore(initialImport, library, drafts);
}
