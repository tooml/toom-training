import { inputAttributes } from "./inputAttributes";

type TextInputProps = {
  readonly id: string;
  readonly kind: "number" | "date" | "text";
  readonly value: string;
  /** Leer, wenn nichts zu beanstanden ist. */
  readonly problem: string;
  readonly onInput: (text: string) => void;
};

export function TextInput(props: TextInputProps) {
  const attributes = () => inputAttributes(props.id, props.kind, props.problem);
  return (
    <input
      id={props.id}
      class="value-input"
      type={attributes().type}
      inputmode={attributes().inputmode}
      autocomplete="off"
      value={props.value}
      aria-invalid={attributes().invalid}
      aria-describedby={attributes().problemId}
      onInput={(event) => props.onInput(event.currentTarget.value)}
    />
  );
}
