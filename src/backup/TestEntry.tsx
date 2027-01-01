import { changeEntry } from "./backupActions";
import { useBackup } from "./backupStore";
import { entryView } from "./backupView";
import { EntryField } from "./EntryField";

export function TestEntry() {
  const backup = useBackup();
  const view = () => entryView(backup.state);
  return (
    <EntryField
      text={view().text}
      status={view().status}
      onChange={(text) => changeEntry(backup, text)}
    />
  );
}
