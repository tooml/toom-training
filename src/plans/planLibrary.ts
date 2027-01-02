import type { AppContent, Plan, StartValueVersion, Template, Weekday } from "../shared";

/** Was beim Start eines Plans eingegeben wird. */
export type PlanStart = {
  readonly startDate: string;
  readonly weekdays: readonly Weekday[];
  readonly startValues: Readonly<Record<string, number>>;
};

export type PlanStamp = { readonly id: string; readonly savedAt: string };

export function findRunningPlan(content: AppContent): Plan | undefined {
  return content.plans.find((plan) => plan.endedAt === undefined);
}

/** Beendet den laufenden Plan, falls es einen gibt, und startet den neuen. Beides oder nichts. */
export function startPlan(
  content: AppContent,
  template: Template,
  start: PlanStart,
  stamp: PlanStamp,
): AppContent {
  const plan = createPlan(content, template, start, stamp);
  const ended = endRunningPlan(content, stamp.savedAt);
  return addPlan(ended, plan);
}

/** Bekannte Übungen gelten so, wie sie in der App stehen, nicht wie in der Datei. */
function createPlan(
  content: AppContent,
  template: Template,
  start: PlanStart,
  { id, savedAt }: PlanStamp,
): Plan {
  const known = new Map(content.exercises.map((exercise) => [exercise.id, exercise]));
  const exercises = template.exercises.map((exercise) => known.get(exercise.id) ?? exercise);
  return {
    id,
    template: { ...template, exercises },
    startDate: start.startDate,
    weekdays: start.weekdays,
    startValues: [{ savedAt, values: start.startValues }],
  };
}

function addPlan(content: AppContent, plan: Plan): AppContent {
  return { ...content, plans: [...content.plans, plan] };
}

export function endRunningPlan(content: AppContent, endedAt: string): AppContent {
  return {
    ...content,
    plans: content.plans.map((plan) => (plan.endedAt === undefined ? { ...plan, endedAt } : plan)),
  };
}

/**
 * Öffnet einen beendeten Plan wieder und beendet einen anderen, der gerade läuft. Beides oder nichts.
 * Gibt es den Plan nicht, bleibt alles, wie es ist.
 */
export function resumePlan(content: AppContent, planId: string, endedAt: string): AppContent {
  if (!content.plans.some((plan) => plan.id === planId)) return content;
  return {
    ...content,
    plans: content.plans.map((plan) => {
      if (plan.id !== planId) return plan.endedAt === undefined ? { ...plan, endedAt } : plan;
      const { endedAt: _, ...resumed } = plan;
      return resumed;
    }),
  };
}

/** Frühere Werte bleiben mit Datum stehen. Die Werte eines beendeten Plans ändern sich nicht. */
export function changeStartValues(
  content: AppContent,
  planId: string,
  version: StartValueVersion,
): AppContent {
  return {
    ...content,
    plans: content.plans.map((plan) =>
      plan.id === planId && plan.endedAt === undefined
        ? { ...plan, startValues: [...plan.startValues, version] }
        : plan,
    ),
  };
}

/** Die geltenden Werte, nach ID. */
export function currentStartValues(plan: Plan): ReadonlyMap<string, number> {
  return new Map(Object.entries(plan.startValues.at(-1)?.values ?? {}));
}
