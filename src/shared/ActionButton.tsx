type ActionButtonProps = {
  readonly label: string;
  readonly kind: "main" | "normal" | "quiet";
  readonly isBusy?: boolean;
  /** Hier gerade nicht möglich. */
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
};

export function ActionButton(props: ActionButtonProps) {
  return (
    <button
      type="button"
      class="action-button"
      data-kind={props.kind}
      disabled={(props.isBusy || props.isDisabled) ?? false}
      onClick={() => props.onPress()}
    >
      {props.label}
    </button>
  );
}
