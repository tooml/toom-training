import { Show } from "solid-js";

type FieldProblemProps = { readonly id: string; readonly text: string };

/** Der Fehler zu einem oder mehreren Feldern. Ohne Text ist nichts zu sehen. */
export function FieldProblem(props: FieldProblemProps) {
  return (
    <Show when={props.text}>
      <p class="field-problem" id={`${props.id}-problem`}>
        {props.text}
      </p>
    </Show>
  );
}
