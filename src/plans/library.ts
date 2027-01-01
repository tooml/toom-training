import type { AppContent, Exercise, ExerciseKind, Template } from "../shared";
import type { Issue } from "./issue";

export const kindNames: Readonly<Record<ExerciseKind, string>> = {
  weightReps: "Gewicht × Wiederholungen",
  reps: "Nur Wiederholungen",
  distance: "Strecke",
  check: "Abhaken",
  hold: "Zeit halten",
};

/** Eine bekannte Übung behält ihre Art. Sonst passten frühere Trainings nicht mehr zu ihr. */
export function findKindConflicts(
  content: AppContent,
  exercises: readonly Exercise[],
): readonly Issue[] {
  return exercises.flatMap((exercise, index) => {
    const known = content.exercises.find((entry) => entry.id === exercise.id);
    if (!known || known.kind === exercise.kind) return [];
    return [
      {
        place: `Übung ${index + 1} (${exercise.name})`,
        text:
          `Die ID „${exercise.id}“ hat in der App schon die Art „${kindNames[known.kind]}“, ` +
          `in der Datei „${kindNames[exercise.kind]}“`,
      },
    ];
  });
}

export function hasNoTemplates(content: AppContent): boolean {
  return content.templates.length === 0;
}

/** Ersetzt ein Template mit derselben ID. Bekannte Übungen bleiben, wie sie sind. */
export function addTemplate(content: AppContent, template: Template): AppContent {
  const isKnown = content.templates.some((entry) => entry.id === template.id);
  const knownIds = new Set(content.exercises.map((exercise) => exercise.id));
  return {
    ...content,
    templates: isKnown
      ? content.templates.map((entry) => (entry.id === template.id ? template : entry))
      : [...content.templates, template],
    exercises: [
      ...content.exercises,
      ...template.exercises.filter((exercise) => !knownIds.has(exercise.id)),
    ],
  };
}

/** Die Übungen bleiben, auch wenn kein Template sie mehr nutzt. */
export function removeTemplate(content: AppContent, id: string): AppContent {
  return { ...content, templates: content.templates.filter((entry) => entry.id !== id) };
}
