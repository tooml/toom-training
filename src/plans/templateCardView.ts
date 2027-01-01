import type { AppContent } from "../shared";

export type TemplateCardView = {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly duration: string;
  /** Je Woche ein Eintrag, für die Balken. */
  readonly weeks: readonly number[];
};

export function listTemplateCards(content: AppContent): readonly TemplateCardView[] {
  return content.templates.map(({ id, name, description, weeks }) => ({
    id,
    name,
    description,
    duration: `${weeks.length} ${weeks.length === 1 ? "Woche" : "Wochen"}`,
    weeks: weeks.map((_, index) => index),
  }));
}
