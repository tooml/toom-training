import { type ParentProps, Show } from "solid-js";

type ValueFieldProps = ParentProps<{
  readonly id: string;
  readonly label: string;
  readonly hint: string;
  /** Leer, wenn nichts zu beanstanden ist. */
  readonly problem: string;
}>;

/** Beschriftung, Eingabe, Hinweis und Fehler eines Feldes. */
export function ValueField(props: ValueFieldProps) {
  return (
    <div class="value-field">
      <label class="plans-strong" for={props.id}>
        {props.label}
      </label>
      {props.children}
      <Show when={props.hint}>
        <p class="plans-muted">{props.hint}</p>
      </Show>
      <Show when={props.problem}>
        <p class="field-problem" id={`${props.id}-problem`}>
          {props.problem}
        </p>
      </Show>
    </div>
  );
}
