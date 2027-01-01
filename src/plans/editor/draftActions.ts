import { snapshot } from "solid-js";
import type { AppContent, Exercise, Template } from "../../shared";
import { addTemplate } from "../library";
import type { Plans } from "../plansStore";
import { runStep } from "../runStep";
import { findTemplate } from "../templateView";
import { whenSaved } from "../whenSaved";
import {
  applyEntry,
  closeEntry,
  copyTemplate,
  createTemplate,
  isEntryPending,
  listExercises,
  moveOpenEntry,
  type NewTemplate,
  openDraft,
  openEntry,
  type OpenEntry,
  openNewEntry,
  removeOpenEntry,
  type TemplateDraft,
  withForm,
  withTemplate,
} from "./draft";
import type { EntryForm } from "./setForm";
import type { Direction } from "./templateEdits";

export function startNew(plans: Plans, input: NewTemplate): void {
  const id = createId();
  const template = createTemplate(id, input);
  plans.drafts.write(openDraft(template, false));
}

export function startEditing(plans: Plans, templateId: string): void {
  const template = storedTemplate(plans, templateId);
  plans.drafts.write(openDraft(template, true));
}

export function startCopy(plans: Plans, templateId: string): void {
  const template = storedTemplate(plans, templateId);
  const copy = copyTemplate(template, createId());
  plans.drafts.write(openDraft(copy, false));
}

function storedTemplate(plans: Plans, templateId: string): Template {
  const found = findTemplate(plans.library.content(), templateId);
  return detach(found);
}

/** Löst das Template vom Zustand der App, damit der Entwurf für sich steht. */
function detach(template: Template | undefined): Template {
  if (!template) throw new Error("Das Template gibt es nicht mehr");
  return snapshot(template);
}

export function createId(): string {
  return crypto.randomUUID();
}

export function discardDraft(plans: Plans): void {
  plans.drafts.write(undefined);
}

/** Die Seite schließt zuerst, sonst wäre sie kurz ohne Entwurf zu sehen. */
export async function leaveDraft(plans: Plans, close: () => Promise<void>): Promise<void> {
  await close();
  discardDraft(plans);
}

export function changeDraft(
  plans: Plans,
  change: (draft: TemplateDraft) => TemplateDraft,
): void {
  const draft = plans.drafts.read();
  const changed = applyIfPresent(draft, change);
  plans.drafts.write(changed);
}

function applyIfPresent<Value>(
  value: Value | undefined,
  change: (value: Value) => Value,
): Value | undefined {
  return value === undefined ? undefined : change(value);
}

export function changeTemplate(plans: Plans, change: (template: Template) => Template): void {
  changeDraft(plans, (draft) => withTemplate(draft, change(draft.template)));
}

export function pickNewEntry(plans: Plans, workoutIndex: number, exercise: Exercise): void {
  changeDraft(plans, (draft) => openNewEntry(draft, workoutIndex, exercise));
}

export function pickEntry(plans: Plans, workoutIndex: number, entryIndex: number): void {
  changeDraft(plans, (draft) => {
    const exercises = listExercises(plans.library.content(), draft.template);
    return openEntry(draft, workoutIndex, entryIndex, exercises);
  });
}

export function changeForm(plans: Plans, change: (form: EntryForm) => EntryForm): void {
  changeOpenEntry(plans, (draft, entry) => withForm(draft, change(entry.form)));
}

export function moveEntryBy(plans: Plans, direction: Direction): void {
  changeOpenEntry(plans, (draft, entry) => moveOpenEntry(draft, entry, direction));
}

export async function applyAndLeave(plans: Plans, close: () => Promise<void>): Promise<void> {
  const content: AppContent = plans.library.content();
  await close();
  changeOpenEntry(plans, (draft, entry) => applyEntry(draft, entry, content));
}

export async function removeAndLeave(plans: Plans, close: () => Promise<void>): Promise<void> {
  await close();
  changeOpenEntry(plans, removeOpenEntry);
}

export async function cancelEntry(plans: Plans, close: () => Promise<void>): Promise<void> {
  await close();
  changeDraft(plans, closeEntry);
}

function changeOpenEntry(
  plans: Plans,
  change: (draft: TemplateDraft, entry: OpenEntry) => TemplateDraft,
): void {
  changeDraft(plans, (draft) => changeIfOpen(draft, change));
}

/** Nach einem doppelten Tipp ist die Übung schon geschlossen, dann ändert sich nichts mehr. */
function changeIfOpen(
  draft: TemplateDraft,
  change: (draft: TemplateDraft, entry: OpenEntry) => TemplateDraft,
): TemplateDraft {
  return draft.entry ? change(draft, draft.entry) : draft;
}

export async function saveDraft(
  plans: Plans,
  template: Template,
  close: () => Promise<void>,
  onProblem: (problem: string) => void,
): Promise<void> {
  const problem = await plans.library.edit((content) => addTemplate(content, template));
  onProblem(problem);
  whenSaved(problem, () => leaveDraft(plans, close));
}

/** Wohin „Entwurf fortsetzen“ führt: zum Editor oder gleich zur offenen Übung darüber. */
export type DraftLinks = { readonly onOpenEditor: () => void; readonly onOpenEntry: () => void };

export function continueDraft(plans: Plans, links: DraftLinks): void {
  const isPending = hasPendingEntry(plans);
  runStep(resumeStep(isPending), { editor: links.onOpenEditor, entry: links.onOpenEntry });
}

export function hasPendingEntry(plans: Plans): boolean {
  const draft = plans.drafts.read();
  return checkDraft(draft, isEntryPending);
}

function checkDraft(
  draft: TemplateDraft | undefined,
  check: (draft: TemplateDraft) => boolean,
): boolean {
  return draft !== undefined && check(draft);
}

function resumeStep(isPending: boolean): "editor" | "entry" {
  return isPending ? "entry" : "editor";
}
