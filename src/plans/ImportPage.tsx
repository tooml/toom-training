import "./plans.css";
import { Show } from "solid-js";
import { ActionButton, AreaHeader, ConfirmDialog } from "../shared";
import { FilePicker } from "./FilePicker";
import { askToReplace, chooseFile, saveImport, stopAsking } from "./importActions";
import { ImportPreview } from "./ImportPreview";
import { importOutcome, importPreview, readExercises } from "./importView";
import { IssueList } from "./IssueList";
import { findKindConflicts } from "./library";
import { usePlans } from "./plansStore";

type ImportPageProps = { readonly onClose: () => void };

/** Zeigt, was in der gewählten Datei steht, bevor etwas gespeichert wird. */
export function ImportPage(props: ImportPageProps) {
  const plans = usePlans();
  const conflicts = () => findKindConflicts(plans.library.content(), readExercises(plans.state));
  const outcome = () => importOutcome(plans.state, conflicts());
  const preview = () => importPreview(outcome().template, plans.library.content());
  return (
    <main class="area plans-page">
      <p class="plans-muted">{plans.state.fileName}</p>
      <AreaHeader title={outcome().title} />
      <p role="status">{outcome().message}</p>
      <IssueList issues={outcome().issues} />
      <Show when={preview()}>{(view) => <ImportPreview view={view()} />}</Show>
      <Show when={plans.state.saveProblem}>
        <p role="alert">Nicht gespeichert. {plans.state.saveProblem}</p>
      </Show>
      <div class="button-group page-buttons">
        <Show
          when={preview()}
          fallback={
            <FilePicker
              kind="main"
              label="Andere Datei wählen"
              onChoose={(file) => chooseFile(plans, file)}
            />
          }
        >
          {(view) => (
            <Show
              when={view().isReplacing}
              fallback={
                <ActionButton
                  kind="main"
                  label="Als Template speichern"
                  isBusy={plans.state.isSaving}
                  onPress={() => saveImport(plans, props.onClose)}
                />
              }
            >
              <ActionButton
                kind="main"
                label="Als Template speichern"
                isBusy={plans.state.isSaving}
                onPress={() => askToReplace(plans)}
              />
            </Show>
          )}
        </Show>
        <ActionButton kind="quiet" label="Abbrechen" onPress={() => props.onClose()} />
      </div>
      <Show when={plans.state.isAsking}>
        <ConfirmDialog
          question="Template ersetzen?"
          detail="Dieses Template ist schon gespeichert. Die Fassung aus der Datei ersetzt es."
          confirmLabel="Ersetzen"
          onConfirm={() => saveImport(plans, props.onClose)}
          onCancel={() => stopAsking(plans)}
        />
      </Show>
    </main>
  );
}
