import type { AppContent, Template } from "../shared";
import {
  changeStartValues,
  endRunningPlan,
  type PlanStamp,
  type PlanStart,
  resumePlan,
  startPlan,
} from "./planLibrary";
import type { Plans } from "./plansStore";
import { findTemplate } from "./templateView";
import { whenSaved } from "./whenSaved";

export async function startTemplate(
  plans: Plans,
  templateId: string,
  start: PlanStart,
  onStarted: () => void,
  onProblem: (problem: string) => void,
): Promise<void> {
  const stamp = createPlanStamp();
  const problem = await plans.library.edit((content) =>
    startStored(content, templateId, start, stamp),
  );
  onProblem(problem);
  whenSaved(problem, onStarted);
}

/** Nimmt das Template aus den gespeicherten Daten, nicht aus der Anzeige. */
function startStored(
  content: AppContent,
  templateId: string,
  start: PlanStart,
  stamp: PlanStamp,
): AppContent {
  const found = findTemplate(content, templateId);
  const template = requireFound(found);
  return startPlan(content, template, start, stamp);
}

function requireFound(template: Template | undefined): Template {
  if (!template) {
    throw new Error("Das Template gibt es nicht mehr");
  }
  return template;
}

export async function endPlan(plans: Plans, onProblem: (problem: string) => void): Promise<void> {
  const { savedAt } = createPlanStamp();
  const problem = await plans.library.edit((content) => endRunningPlan(content, savedAt));
  onProblem(problem);
}

export async function continuePlan(
  plans: Plans,
  planId: string,
  onProblem: (problem: string) => void,
): Promise<void> {
  const { savedAt } = createPlanStamp();
  const problem = await plans.library.edit((content) => resumePlan(content, planId, savedAt));
  onProblem(problem);
}

export async function saveStartValues(
  plans: Plans,
  planId: string,
  values: Readonly<Record<string, number>>,
  onSaved: () => void,
  onProblem: (problem: string) => void,
): Promise<void> {
  const { savedAt } = createPlanStamp();
  const problem = await plans.library.edit((content) =>
    changeStartValues(content, planId, { savedAt, values }),
  );
  onProblem(problem);
  whenSaved(problem, onSaved);
}

function createPlanStamp(): PlanStamp {
  return { id: crypto.randomUUID(), savedAt: new Date().toISOString() };
}
