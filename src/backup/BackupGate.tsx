import "./backup.css";
import { Match, type ParentProps, Switch } from "solid-js";
import { AccessScreen } from "./AccessScreen";
import { askIfNeeded, openBackup } from "./backupActions";
import { useBackup } from "./backupStore";
import { visibleScreen } from "./backupView";
import { matches } from "./matches";
import { QuestionScreen } from "./QuestionScreen";
import { StartFailure } from "./StartFailure";
import { whenReturned, whenShown, whenTapped } from "./whenShown";

/** Zeigt die App, solange mit der Sicherung nichts zu tun ist. */
export function BackupGate(props: ParentProps) {
  const backup = useBackup();
  const screen = () => visibleScreen(backup.state);
  whenShown(() => openBackup(backup));
  whenReturned(() => openBackup(backup));
  whenTapped(() => askIfNeeded(backup, "tap"));
  return (
    <Switch>
      <Match when={matches(screen(), "open")}>{props.children}</Match>
      <Match when={matches(screen(), "access")}>
        <AccessScreen />
      </Match>
      <Match when={matches(screen(), "question")}>
        <QuestionScreen />
      </Match>
      <Match when={matches(screen(), "startFailed")}>
        <StartFailure />
      </Match>
    </Switch>
  );
}
