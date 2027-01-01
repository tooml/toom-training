import { For, Show } from "solid-js";
import type { EntryView } from "./templateView";

type ExerciseEntryProps = { readonly view: EntryView };

/** Eine Übung mit Kurzvorgabe. Ein Tipp zeigt alle Sätze, Pause und Hinweis. */
export function ExerciseEntry(props: ExerciseEntryProps) {
  return (
    <details class="exercise-entry">
      <summary>
        <span class="plans-strong">{props.view.name}</span>
        <span>{props.view.summary}</span>
        <Show when={props.view.partner}>
          <span class="plans-muted">{props.view.partner}</span>
        </Show>
      </summary>
      <ul class="set-list">
        <For each={props.view.sets}>
          {(set) => (
            <li>
              <span class="plans-muted">{set.label}</span>
              <span>{set.text}</span>
            </li>
          )}
        </For>
      </ul>
      <p>{props.view.rest}</p>
      <Show when={props.view.note}>
        <p class="plans-muted">{props.view.note}</p>
      </Show>
    </details>
  );
}
