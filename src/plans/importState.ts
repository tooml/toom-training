import type { Template } from "../shared";
import type { TemplateReading } from "./readTemplate";

/** Die gewählte Datei. Sie liegt nicht in der Seite, damit sie einen Wechsel der Anzeige übersteht. */
export type ImportState = {
  readonly fileName: string;
  /** Fehlt, solange keine Datei gewählt ist, z. B. nach dem Neuladen. */
  readonly reading: TemplateReading | undefined;
  /** Die Rückfrage vor dem Ersetzen ist offen. */
  readonly isAsking: boolean;
  readonly isSaving: boolean;
  readonly saveProblem: string;
};

export const initialImport: ImportState = {
  fileName: "",
  reading: undefined,
  isAsking: false,
  isSaving: false,
  saveProblem: "",
};

export function chosenImport(fileName: string, reading: TemplateReading): ImportState {
  return { fileName, reading, isAsking: false, isSaving: false, saveProblem: "" };
}

export function requireTemplate(state: ImportState): Template {
  if (state.reading?.kind !== "valid") {
    throw new Error("Es gibt kein fehlerfreies Template zum Speichern");
  }
  return state.reading.template;
}
