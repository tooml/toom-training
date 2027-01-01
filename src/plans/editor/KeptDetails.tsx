import { For, Show } from "solid-js";

type KeptDetailsProps = {
  /** Leer, wenn die Übung nicht im Wechsel gemacht wird. */
  readonly partner: string;
  readonly note: string;
  readonly warmup: readonly string[];
};

/** Angaben einer Übung, die der Editor zeigt, aber nicht ändert. */
export function KeptDetails(props: KeptDetailsProps) {
  return (
    <div class="kept-details plans-muted">
      <Show when={props.partner}>
        <p>{props.partner}</p>
      </Show>
      <Show when={props.note}>
        <p>Hinweis: {props.note}</p>
      </Show>
      <For each={props.warmup}>{(text) => <p>Aufwärmen: {text}</p>}</For>
    </div>
  );
}
