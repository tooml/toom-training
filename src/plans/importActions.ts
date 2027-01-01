import { chosenImport, requireTemplate } from "./importState";
import { addTemplate } from "./library";
import type { Plans } from "./plansStore";
import { readFileText } from "./readFileText";
import { readTemplate } from "./readTemplate";
import { whenSaved } from "./whenSaved";

export async function chooseFile(plans: Plans, file: File): Promise<void> {
  const text = await readFileText(file);
  const reading = readTemplate(text);
  plans.update(chosenImport(file.name, reading));
}

export function askToReplace(plans: Plans): void {
  plans.update({ isAsking: true });
}

export function stopAsking(plans: Plans): void {
  plans.update({ isAsking: false });
}

export async function saveImport(plans: Plans, onSaved: () => void): Promise<void> {
  const template = requireTemplate(plans.current());
  plans.update({ isAsking: false, isSaving: true, saveProblem: "" });
  const saveProblem = await plans.library.edit((content) => addTemplate(content, template));
  plans.update({ isSaving: false, saveProblem });
  whenSaved(saveProblem, onSaved);
}
