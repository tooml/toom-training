type NoticeLineProps = {
  readonly text: string;
  readonly detail: string;
};

export function NoticeLine(props: NoticeLineProps) {
  return (
    <div role="status">
      <p>{props.text}</p>
      <p class="backup-muted">{props.detail}</p>
    </div>
  );
}
