import { For, Show } from "solid-js";
import type { ChangedSet } from "./valuePreview";

type ChangePreviewProps = {
  readonly note: string;
  /** Es gibt Änderungen zu zeigen. */
  readonly isReady: boolean;
  readonly changes: readonly ChangedSet[];
};

/** Was sich am nächsten Training ändert, vorher und nachher. */
export function ChangePreview(props: ChangePreviewProps) {
  return (
    <section class="plans-card change-preview">
      <h2 class="workout-title">Nächstes Training</h2>
      <Show when={props.note}>
        <p>{props.note}</p>
      </Show>
      <Show when={props.isReady}>
        <ul class="set-list">
          <For each={props.changes} keyed={false}>
            {(change) => (
              <li>
                <span class="plans-strong">{change().exercise}</span>
                <span class="plans-muted">{change().label}</span>
                <span class="plans-muted">Vorher: {change().before}</span>
                <span>Nachher: {change().after}</span>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </section>
  );
}
