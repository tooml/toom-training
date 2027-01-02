import type { AppContent, Plan, Weekday } from "../shared";
import type { WorkoutPosition } from "./planView";

export const weekdayNames: readonly { readonly id: Weekday; readonly label: string }[] = [
  { id: "mon", label: "Mo" },
  { id: "tue", label: "Di" },
  { id: "wed", label: "Mi" },
  { id: "thu", label: "Do" },
  { id: "fri", label: "Fr" },
  { id: "sat", label: "Sa" },
  { id: "sun", label: "So" },
];

/** Stand eines Plans, für die Karte und den Kopf der Seite. */
export type PlanStatusView = {
  readonly id: string;
  readonly name: string;
  readonly isRunning: boolean;
  readonly badge: string;
  /** Startdatum mit Trainingstagen, bei einem beendeten Plan auch das Ende. */
  readonly period: string;
  /** Leer, wenn der Plan beendet ist. */
  readonly position: string;
  /** Je Woche, ob sie gerade dran ist. */
  readonly weeks: readonly boolean[];
};

/** Der laufende Plan zuerst, danach die beendeten, der neueste oben. */
export function sortPlans(content: AppContent): readonly Plan[] {
  const newestFirst = [...content.plans].reverse();
  return [
    ...newestFirst.filter((plan) => plan.endedAt === undefined),
    ...newestFirst.filter((plan) => plan.endedAt !== undefined),
  ];
}

export function hasPlans(content: AppContent): boolean {
  return content.plans.length > 0;
}

export function planStatusView(plan: Plan, next: WorkoutPosition | undefined): PlanStatusView {
  const long = (date: Date) => date.toLocaleDateString("de-DE", { dateStyle: "long" });
  // Mittags, damit keine Zeitzone den Tag verschiebt.
  const start = long(new Date(`${plan.startDate}T12:00:00`));
  const days = weekdayNames.filter(({ id }) => plan.weekdays.includes(id)).map(({ label }) => label);
  const weeks = plan.template.weeks;
  return {
    id: plan.id,
    name: plan.template.name,
    isRunning: plan.endedAt === undefined,
    badge: plan.endedAt === undefined ? "Läuft" : "Abgeschlossen",
    period:
      plan.endedAt === undefined
        ? [`Seit ${start}`, days.join(", ")].filter(Boolean).join(" · ")
        : `Start ${start}, beendet ${long(new Date(plan.endedAt))}`,
    position: next ? `Woche ${next.week + 1} von ${weeks.length}` : "",
    weeks: weeks.map((_, index) => index === next?.week),
  };
}

export type WorkoutFieldView = {
  readonly position: WorkoutPosition;
  readonly label: string;
  readonly isNext: boolean;
  readonly isOpen: boolean;
};

export type WeekRowView = {
  readonly title: string;
  readonly fields: readonly WorkoutFieldView[];
  readonly isOpen: boolean;
};

export function listWeekRows(
  plan: Plan,
  next: WorkoutPosition | undefined,
  open: WorkoutPosition | undefined,
): readonly WeekRowView[] {
  return plan.template.weeks.map((entry, week) => ({
    title: [`Woche ${week + 1}`, entry.name].filter(Boolean).join(", "),
    isOpen: open?.week === week,
    fields: entry.workouts.map((workout, day) => ({
      position: { week, day },
      label: workout.name,
      isNext: next?.week === week && next.day === day,
      isOpen: open?.week === week && open.day === day,
    })),
  }));
}

/** Ändern lässt sich nur ein laufender Plan, und nur, wenn er Startwerte hat. */
export function canChangeValues(plan: Plan): boolean {
  return plan.endedAt === undefined && plan.template.startValues.length > 0;
}

/** Was ein Tipp auf „Plan fortsetzen“ auslöst. */
export function chooseResumeStep(running: Plan | undefined): "ask" | "resume" {
  return running ? "ask" : "resume";
}
