import { For, Show } from "solid-js";
import type { PlanStatusView } from "./planCardView";

type PlanCardProps = {
  readonly view: PlanStatusView;
  readonly onOpen: () => void;
};

export function PlanCard(props: PlanCardProps) {
  return (
    <button
      type="button"
      class="plan-card"
      data-running={props.view.isRunning}
      onClick={() => props.onOpen()}
    >
      <span class="plan-card-head">
        <span class="template-name">{props.view.name}</span>
        <span class="plan-badge">{props.view.badge}</span>
      </span>
      <span class="plans-muted">{props.view.period}</span>
      <Show when={props.view.isRunning}>
        <span>{props.view.position}</span>
        <span class="week-bars" aria-hidden="true">
          <For each={props.view.weeks} keyed={false}>
            {(isCurrent) => <span class="week-bar" data-current={isCurrent()} />}
          </For>
        </span>
      </Show>
    </button>
  );
}
