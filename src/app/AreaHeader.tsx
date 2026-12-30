type AreaHeaderProps = {
  readonly title: string;
};

export function AreaHeader(props: AreaHeaderProps) {
  return (
    <header>
      <h1 class="area-title">{props.title}</h1>
      <p class="area-note">Hier ist noch nichts.</p>
    </header>
  );
}
