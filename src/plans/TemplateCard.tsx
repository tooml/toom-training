import { For } from "solid-js";
import { ActionButton } from "../shared";
import type { TemplateCardView } from "./templateCardView";

type TemplateCardProps = {
  readonly view: TemplateCardView;
  readonly onOpen: () => void;
  readonly onStart: () => void;
};

export function TemplateCard(props: TemplateCardProps) {
  return (
    <div class="template-card">
      <button type="button" class="template-open" onClick={() => props.onOpen()}>
        <span class="template-name">{props.view.name}</span>
        <span class="plans-muted">{props.view.duration}</span>
        <span>{props.view.description}</span>
        <span class="week-bars" aria-hidden="true">
          <For each={props.view.weeks}>{() => <span class="week-bar" />}</For>
        </span>
      </button>
      <ActionButton kind="normal" label="Starten" onPress={() => props.onStart()} />
    </div>
  );
}
