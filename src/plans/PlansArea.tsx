import "./plans.css";
import { Show } from "solid-js";
import { FilePicker } from "./FilePicker";
import { chooseFile } from "./importActions";
import { hasNoTemplates } from "./library";
import { usePlans } from "./plansStore";

type PlansAreaProps = { readonly onImport: () => void };

/** Inhalt des Bereichs Pläne. */
export function PlansArea(props: PlansAreaProps) {
  const plans = usePlans();
  return (
    <section class="plans-section">
      <Show when={hasNoTemplates(plans.library.content())}>
        <p>Noch kein Template. Importiere eine Datei.</p>
      </Show>
      <FilePicker
        label="Importieren"
        onChoose={(file) => chooseFile(plans, file).then(props.onImport)}
      />
    </section>
  );
}
