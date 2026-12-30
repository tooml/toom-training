type NavigationItemProps = {
  readonly label: string;
  readonly current: "page" | undefined;
  readonly onSelect: () => void;
};

export function NavigationItem(props: NavigationItemProps) {
  return (
    <button
      type="button"
      class="navigation-item"
      aria-current={props.current}
      onClick={() => props.onSelect()}
    >
      {props.label}
    </button>
  );
}
