type VersionLineProps = {
  readonly version: string;
};

export function VersionLine(props: VersionLineProps) {
  return <p class="version-line">Version {props.version}</p>;
}
