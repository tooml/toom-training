import { readNumber } from "../startValueInput";
import type { NewTemplate } from "./draft";

/** Was auf der Seite „Neues Template“ eingegeben ist. */
export type NewTemplateForm = {
  readonly name: string;
  readonly description: string;
  readonly weeks: string;
  readonly workouts: string;
};

export const emptyTemplateForm: NewTemplateForm = {
  name: "",
  description: "",
  weeks: "4",
  workouts: "2",
};

const limits = { weeks: 52, workouts: 14 } as const;

type CountField = keyof typeof limits;

/** Je Feld ein Text, leer heißt: in Ordnung. */
export type FormProblems = Readonly<Record<keyof NewTemplateForm, string>>;

export const noFormProblems: FormProblems = {
  name: "",
  description: "",
  weeks: "",
  workouts: "",
};

export function findFormProblems(form: NewTemplateForm): FormProblems {
  const weeks = readNumber(form.weeks);
  const workouts = readNumber(form.workouts);
  return checkForm(form, weeks, workouts);
}

function checkForm(
  form: NewTemplateForm,
  weeks: number | undefined,
  workouts: number | undefined,
): FormProblems {
  const countProblem = (value: number | undefined, most: number) =>
    value !== undefined && Number.isInteger(value) && value >= 1 && value <= most
      ? ""
      : `Bitte eine ganze Zahl von 1 bis ${most} eingeben.`;
  return {
    name: form.name.trim() ? "" : "Bitte ausfüllen.",
    description: form.description.trim() ? "" : "Bitte ausfüllen.",
    weeks: countProblem(weeks, limits.weeks),
    workouts: countProblem(workouts, limits.workouts),
  };
}

export function pickProblems(problems: FormProblems, isChecked: boolean): FormProblems {
  return isChecked ? problems : noFormProblems;
}

export function createStep(problems: FormProblems): "correct" | "create" {
  return Object.values(problems).some(Boolean) ? "correct" : "create";
}

/** Nur für geprüfte Eingaben. */
export function readForm(form: NewTemplateForm): NewTemplate {
  const weeks = readNumber(form.weeks);
  const workouts = readNumber(form.workouts);
  return withCounts(form, weeks, workouts);
}

function withCounts(
  { name, description }: NewTemplateForm,
  weeks = 1,
  workouts = 1,
): NewTemplate {
  return { name, description, weeks, workouts };
}

/** Ein Schritt nach oben oder unten innerhalb der Grenzen. */
export function steppedCount(field: CountField, text: string, direction: 1 | -1): string {
  const value = readNumber(text);
  return stepWithin(value, direction, limits[field]);
}

function stepWithin(value: number | undefined, direction: 1 | -1, most: number): string {
  const next = Math.round(value || 0) + direction;
  return String(Math.min(most, Math.max(1, next)));
}
