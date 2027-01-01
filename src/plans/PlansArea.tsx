import "./plans.css";
import { For, Show } from "solid-js";
import { FilePicker } from "./FilePicker";
import { chooseFile } from "./importActions";
import { hasNoTemplates } from "./library";
import { usePlans } from "./plansStore";
import { TemplateCard } from "./TemplateCard";
import { listTemplateCards } from "./templateCardView";

type PlansAreaProps = {
  readonly onImport: () => void;
  readonly onOpenTemplate: (templateId: string) => void;
};

/** Inhalt des Bereichs Pläne. */
export function PlansArea(props: PlansAreaProps) {
  const plans = usePlans();
  return (
    <section class="plans-section">
      <Show
        when={hasNoTemplates(plans.library.content())}
        fallback={<h2 class="plans-heading">Templates</h2>}
      >
        <p>Noch kein Template. Importiere eine Datei.</p>
      </Show>
      <For each={listTemplateCards(plans.library.content())}>
        {(card) => <TemplateCard view={card} onOpen={() => props.onOpenTemplate(card.id)} />}
      </For>
      <FilePicker
        label="Importieren"
        onChoose={(file) => chooseFile(plans, file).then(props.onImport)}
      />
    </section>
  );
}
