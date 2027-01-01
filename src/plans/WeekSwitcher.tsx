import { Show } from "solid-js";
import type { WeekView } from "./templateView";

type WeekSwitcherProps = {
  readonly view: WeekView;
  readonly onSelect: (index: number) => void;
};

export function WeekSwitcher(props: WeekSwitcherProps) {
  return (
    <div class="week-switcher">
      <button
        type="button"
        class="week-arrow"
        aria-label="Vorige Woche"
        disabled={props.view.isFirst}
        onClick={() => props.onSelect(props.view.previous)}
      >
        ‹
      </button>
      <div class="week-title" role="status">
        <p class="plans-strong">{props.view.position}</p>
        <Show when={props.view.name}>
          <p class="plans-muted">{props.view.name}</p>
        </Show>
      </div>
      <button
        type="button"
        class="week-arrow"
        aria-label="Nächste Woche"
        disabled={props.view.isLast}
        onClick={() => props.onSelect(props.view.next)}
      >
        ›
      </button>
    </div>
  );
}
