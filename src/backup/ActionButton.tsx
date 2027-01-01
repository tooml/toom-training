type ActionButtonProps = {
  readonly label: string;
  readonly kind: "main" | "normal" | "quiet";
  readonly onPress: () => void;
};

export function ActionButton(props: ActionButtonProps) {
  return (
    <button
      type="button"
      class="action-button"
      data-kind={props.kind}
      onClick={() => props.onPress()}
    >
      {props.label}
    </button>
  );
}
