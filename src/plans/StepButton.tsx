type StepButtonProps = {
  readonly sign: "−" | "+";
  readonly label: string;
  readonly onPress: () => void;
};

export function StepButton(props: StepButtonProps) {
  return (
    <button
      type="button"
      class="week-arrow"
      aria-label={props.label}
      onClick={() => props.onPress()}
    >
      {props.sign}
    </button>
  );
}
