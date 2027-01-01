import type { TemplateDraft } from "./draft";

/** Der Entwurf bleibt auf dem Gerät. Die Sicherung bei GitHub kennt ihn nicht. */
const draftKey = "toom-training-template-draft";

/** Was sich nicht lesen lässt, gilt als kein Entwurf. */
export function recallDraft(): TemplateDraft | undefined {
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey) ?? "null") as TemplateDraft | null;
    const isReadable =
      draft?.version === 1 &&
      Array.isArray(draft.template?.weeks) &&
      draft.template.weeks.length > 0 &&
      Array.isArray(draft.start?.weeks);
    return isReadable ? draft : undefined;
  } catch {
    return undefined;
  }
}

/** Sofort geschrieben, damit auch beim Schließen der App nichts fehlt. Leer heißt: gemerkt. */
export function rememberDraft(draft: TemplateDraft | undefined): string {
  try {
    if (draft) localStorage.setItem(draftKey, JSON.stringify(draft));
    else localStorage.removeItem(draftKey);
    return "";
  } catch {
    return "Der Entwurf lässt sich auf diesem Gerät gerade nicht merken. Speichere bald.";
  }
}
