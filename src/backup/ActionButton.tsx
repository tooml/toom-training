type ActionButtonProps = {
  readonly label: string;
  readonly onPress: () => void;
};

export function ActionButton(props: ActionButtonProps) {
  return (
    <button type="button" class="action-button" onClick={() => props.onPress()}>
      {props.label}
    </button>
  );
}
