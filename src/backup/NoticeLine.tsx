type NoticeLineProps = {
  readonly kind: string;
  readonly text: string;
  readonly detail: string;
};

export function NoticeLine(props: NoticeLineProps) {
  return (
    <div class="notice" role="status" data-kind={props.kind}>
      <p>{props.text}</p>
      <p class="notice-detail">{props.detail}</p>
    </div>
  );
}
