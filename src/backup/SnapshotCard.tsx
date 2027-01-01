type SnapshotCardProps = {
  readonly title: string;
  readonly time: string;
  readonly entry: string;
};

export function SnapshotCard(props: SnapshotCardProps) {
  return (
    <div class="snapshot-card">
      <p class="backup-strong">{props.title}</p>
      <p class="backup-muted">{props.time}</p>
      <p class="snapshot-entry">{props.entry}</p>
    </div>
  );
}
