type FolderStatusProps = {
  readonly name: string;
  readonly permissionText: string;
};

export function FolderStatus(props: FolderStatusProps) {
  return (
    <div>
      <p class="folder-name">{props.name}</p>
      <p class="folder-permission">{props.permissionText}</p>
    </div>
  );
}
