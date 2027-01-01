import { TextInput } from "../TextInput";

type NumberFieldProps = {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  /** Leer, wenn nichts zu beanstanden ist. Der Text selbst steht unter der Gruppe. */
  readonly problem: string;
  readonly onInput: (text: string) => void;
};

export function NumberField(props: NumberFieldProps) {
  return (
    <div class="editor-field">
      <label for={props.id}>{props.label}</label>
      <TextInput
        id={props.id}
        kind="number"
        value={props.value}
        problem={props.problem}
        onInput={props.onInput}
      />
    </div>
  );
}
