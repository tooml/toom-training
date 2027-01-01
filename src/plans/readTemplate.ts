import { checkField, listFields } from "./fieldChecks";
import type { Issue } from "./issue";
import {
  findDuplicateIds,
  findMisplacedFields,
  findMissingExercises,
  findWrongPairs,
  findWrongSetReferences,
  findWrongStartValues,
  soundParts,
} from "./relationChecks";
import type { Template } from "./template";
import { listParts } from "./templateParts";

export type TemplateReading =
  | { readonly kind: "valid"; readonly template: Template }
  | { readonly kind: "notTemplate" }
  | { readonly kind: "tooNew" }
  | { readonly kind: "invalid"; readonly issues: readonly Issue[] };

/** Liest den Text einer Datei. Nur ein fehlerfreies Template kommt als solches heraus. */
export function readTemplate(text: string): TemplateReading {
  const value = parseJson(text);
  const issues = findIssues(value);
  return judge(value, issues);
}

function findIssues(value: unknown): readonly Issue[] {
  const parts = listParts(value);
  const fields = parts.flatMap(listFields);
  const fieldIssues = fields.flatMap(checkField);
  const sound = soundParts(parts, fieldIssues);
  return [
    ...fieldIssues,
    ...findDuplicateIds(sound),
    ...findMissingExercises(sound),
    ...findWrongStartValues(sound),
    ...findMisplacedFields(sound),
    ...findWrongPairs(sound),
    ...findWrongSetReferences(sound),
  ];
}

/** Ist der Text kein JSON, kommt nichts heraus. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Eine neuere Version darf Felder haben, die hier fehlen. Deshalb zählt sie vor allen Fehlern. */
function judge(value: unknown, issues: readonly Issue[]): TemplateReading {
  const head = value as { format?: unknown; version?: unknown } | null | undefined;
  if (head?.format !== "toom-training-template") return { kind: "notTemplate" };
  if (typeof head.version === "number" && head.version > 1) return { kind: "tooNew" };
  if (issues.length > 0) return { kind: "invalid", issues };
  return { kind: "valid", template: value as Template };
}
