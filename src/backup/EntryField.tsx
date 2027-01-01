type EntryFieldProps = {
  readonly text: string;
  readonly status: string;
  readonly onChange: (text: string) => void;
};

export function EntryField(props: EntryFieldProps) {
  return (
    <div class="entry-field">
      <label class="backup-strong" for="test-entry">
        Testeintrag
      </label>
      <textarea
        id="test-entry"
        rows={3}
        value={props.text}
        onInput={(event) => props.onChange(event.currentTarget.value)}
      />
      <p class="backup-muted" role="status">
        {props.status}
      </p>
    </div>
  );
}
