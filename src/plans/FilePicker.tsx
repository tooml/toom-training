import { takeFile } from "./takeFile";

type FilePickerProps = {
  readonly label: string;
  readonly kind: "main" | "normal";
  readonly onChoose: (file: File) => void;
};

/** Ohne Dateityp, weil Android sonst manche JSON-Datei ausgraut. Was falsch ist, zeigt die Prüfung. */
export function FilePicker(props: FilePickerProps) {
  return (
    <label class="action-button file-picker" data-kind={props.kind}>
      {props.label}
      <input type="file" onChange={(event) => takeFile(event.currentTarget, props.onChoose)} />
    </label>
  );
}
