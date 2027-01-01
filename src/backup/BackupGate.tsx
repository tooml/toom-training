import "./backup.css";
import { Match, type ParentProps, Switch } from "solid-js";
import { openBackup } from "./backupActions";
import { useBackup } from "./backupStore";
import { visibleScreen } from "./backupView";
import { matches } from "./matches";
import { QuestionScreen } from "./QuestionScreen";
import { StartFailure } from "./StartFailure";
import { syncBeforeLeaving, syncWithGithub } from "./syncing";
import { whenLeft, whenOnline, whenReturned, whenShown } from "./whenShown";

/** Zeigt die App, sobald ihre Daten geladen sind und keine Entscheidung aussteht. */
export function BackupGate(props: ParentProps) {
  const backup = useBackup();
  const screen = () => visibleScreen(backup.state);
  whenShown(() => openBackup(backup));
  whenReturned(() => openBackup(backup));
  whenOnline(() => syncWithGithub(backup));
  whenLeft(() => syncBeforeLeaving(backup));
  return (
    <Switch>
      <Match when={matches(screen(), "open")}>{props.children}</Match>
      <Match when={matches(screen(), "question")}>
        <QuestionScreen />
      </Match>
      <Match when={matches(screen(), "startFailed")}>
        <StartFailure />
      </Match>
    </Switch>
  );
}
