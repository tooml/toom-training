import type { AppContent, Template } from "../../shared";
import type { Issue } from "../issue";
import { findKindConflicts } from "../library";
import { readTemplate, type TemplateReading } from "../readTemplate";
import { findTemplate } from "../templateView";
import type { TemplateDraft } from "./draft";

/** Dieselbe Prüfung wie beim Import, mit Meldungen, die zum Editor passen. */
export function findDraftIssues(template: Template, content: AppContent): readonly Issue[] {
  const text = toText(template);
  const reading = readTemplate(text);
  const conflicts = findKindConflicts(content, template.exercises);
  return describeIssues(issuesOf(reading), conflicts);
}

/** Der Umweg über den Text stellt sicher, dass genau das geprüft wird, was gespeichert würde. */
function toText(template: Template): string {
  return JSON.stringify(template);
}

function issuesOf(reading: TemplateReading): readonly Issue[] {
  return reading.kind === "invalid" ? reading.issues : [];
}

function describeIssues(
  issues: readonly Issue[],
  conflicts: readonly Issue[],
): readonly Issue[] {
  return [...issues, ...conflicts]
    // Ohne jede Übung sagen schon die Trainings, was fehlt.
    .filter(({ place, text }) => place !== "Template" || !text.startsWith("Übungen sind"))
    .map(({ place, text }) => ({
      place,
      text: text
        .replace(/^Übungen sind falsch, .*/, "keine Übung")
        .replace(/ ist falsch, erwartet: ein Text$/, " fehlt")
        .replace("in der Datei", "im Template"),
    }));
}

export type SaveStep = "correct" | "ask" | "save";

/** Hat sich das gespeicherte Template seit dem Öffnen geändert, wird vorher gefragt. */
export function findSaveStep(draft: TemplateDraft, content: AppContent): SaveStep {
  const issues = findDraftIssues(draft.template, content);
  const stored = findTemplate(content, draft.template.id);
  return chooseSaveStep(draft, issues, stored);
}

function chooseSaveStep(
  { start, isStored }: TemplateDraft,
  issues: readonly Issue[],
  stored: Template | undefined,
): SaveStep {
  if (issues.length > 0) return "correct";
  const expected = isStored ? start : undefined;
  return JSON.stringify(stored) === JSON.stringify(expected) ? "save" : "ask";
}

export function isDraftChanged({ start, template }: TemplateDraft): boolean {
  return JSON.stringify(start) !== JSON.stringify(template);
}
