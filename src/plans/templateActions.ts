import { removeTemplate } from "./library";
import type { Plans } from "./plansStore";
import { whenSaved } from "./whenSaved";

export async function deleteTemplate(
  plans: Plans,
  id: string,
  onDeleted: () => void,
  onProblem: (problem: string) => void,
): Promise<void> {
  const problem = await plans.library.edit((content) => removeTemplate(content, id));
  onProblem(problem);
  whenSaved(problem, onDeleted);
}
