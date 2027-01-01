import { type Backup, editContent, readContent } from "../backup";
import type { Library } from "../plans";

/** Gibt den Plänen Zugang zu den Daten, die die Sicherung verwaltet. */
export function connectLibrary(backup: Backup): Library {
  return {
    content: () => readContent(backup),
    edit: (change) => editContent(backup, change),
  };
}
