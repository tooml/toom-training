import { For, type ParentProps, Show } from "solid-js";
import { ariaFlag } from "./ariaFlag";
import type { WeekRowView } from "./planCardView";
import type { WorkoutPosition } from "./planView";

type WeekRowProps = ParentProps<{
  readonly view: WeekRowView;
  readonly onSelect: (position: WorkoutPosition) => void;
}>;

/** Eine Woche mit einem Feld pro Training. Darunter ist Platz für das geöffnete. */
export function WeekRow(props: WeekRowProps) {
  return (
    <section class="week-row">
      <h2 class="week-row-title">{props.view.title}</h2>
      <div class="workout-fields">
        <For each={props.view.fields} keyed={false}>
          {(field) => (
            <button
              type="button"
              class="workout-field"
              data-next={field().isNext}
              aria-expanded={ariaFlag(field().isOpen)}
              onClick={() => props.onSelect(field().position)}
            >
              {field().label}
              <Show when={field().isNext}>
                <span class="visually-hidden">, als Nächstes dran</span>
              </Show>
            </button>
          )}
        </For>
      </div>
      {props.children}
    </section>
  );
}
