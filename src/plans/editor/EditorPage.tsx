import "../plans.css";
import "./editor.css";
import { createSignal, For, Show } from "solid-js";
import { ActionButton, AreaHeader, ConfirmDialog, matches } from "../../shared";
import { ConfirmedAction } from "../ConfirmedAction";
import { IssueList } from "../IssueList";
import { usePlans } from "../plansStore";
import { problemText } from "../problemText";
import { runStep } from "../runStep";
import { collectNames, weekView } from "../templateView";
import { TextInput } from "../TextInput";
import { ValueField } from "../ValueField";
import { WeekSwitcher } from "../WeekSwitcher";
import { ChoiceButtons } from "./ChoiceButtons";
import type { TemplateDraft } from "./draft";
import {
  cancelEntry,
  changeDraft,
  changeTemplate,
  hasPendingEntry,
  leaveDraft,
  pickEntry,
  saveDraft,
} from "./draftActions";
import { findDraftIssues, findSaveStep } from "./draftSaving";
import {
  cancelStep,
  issuesView,
  listWorkoutRows,
  pendingName,
  removeWorkoutDetail,
  runningNote,
  scopeNames,
  titleOf,
  toggled,
} from "./editorView";
import { PendingEntry } from "./PendingEntry";
import {
  addWeek,
  addWorkout,
  canRemoveWeek,
  canRemoveWorkout,
  removeWeek,
  removeWorkout,
  renameWorkout,
} from "./templateEdits";
import { WorkoutEditor } from "./WorkoutEditor";

type EditorPageProps = {
  readonly onPickExercise: (workoutIndex: number) => void;
  readonly onOpenEntry: () => void;
  readonly onClose: () => Promise<void>;
};

/** Bearbeitet den Entwurf eines Templates. */
export function EditorPage(props: EditorPageProps) {
  const plans = usePlans();
  return (
    <main class="area plans-page">
      <Show
        when={plans.drafts.read()}
        fallback={
          <>
            <p>Es gibt keinen Entwurf.</p>
            <ActionButton
              kind="normal"
              label="Zu den Plänen"
              onPress={() => void props.onClose()}
            />
          </>
        }
      >
        {(draft) => (
          <>
            <p class="plans-muted">Template bearbeiten</p>
            <AreaHeader title={titleOf(draft().template.name)} />
            <Show when={plans.drafts.problem()}>
              <p role="alert">{plans.drafts.problem()}</p>
            </Show>
            <Show
              when={hasPendingEntry(plans)}
              fallback={
                <Editor
                  draft={draft()}
                  onPickExercise={props.onPickExercise}
                  onOpenEntry={props.onOpenEntry}
                  onClose={props.onClose}
                />
              }
            >
              <PendingEntry
                name={pendingName(draft())}
                onContinue={props.onOpenEntry}
                onDiscard={() => void cancelEntry(plans, stay)}
              />
            </Show>
          </>
        )}
      </Show>
    </main>
  );
}

/** Der Editor ist schon zu sehen, es gibt nichts zu schließen. */
async function stay(): Promise<void> {}

type EditorProps = EditorPageProps & { readonly draft: TemplateDraft };

function Editor(props: EditorProps) {
  const plans = usePlans();
  const [openWorkout, setOpenWorkout] = createSignal(-1);
  const [isChecked, setChecked] = createSignal(false);
  const [question, setQuestion] = createSignal<"none" | "replace" | "discard">("none");
  const [isSaving, setSaving] = createSignal(false);
  const [problem, setProblem] = createSignal("");
  const template = () => props.draft.template;
  const weekIndex = () => props.draft.weekIndex;
  const scope = () => props.draft.scope;
  const names = () => collectNames(plans.library.content(), template());
  const place = (workoutIndex: number) => ({ weekIndex: weekIndex(), workoutIndex });
  const issues = () =>
    issuesView(findDraftIssues(template(), plans.library.content()), isChecked());
  const save = () => {
    setQuestion("none");
    setSaving(true);
    void saveDraft(plans, template(), props.onClose, (reason) => {
      setProblem(reason);
      setSaving(false);
    });
  };
  return (
    <>
      <details class="exercise-entry">
        <summary>Name und Kurzbeschreibung ändern</summary>
        <ValueField id="template-name" label="Name" hint="" problem="">
          <TextInput
            id="template-name"
            kind="text"
            value={template().name}
            problem=""
            onInput={(name) => changeTemplate(plans, (all) => ({ ...all, name }))}
          />
        </ValueField>
        <ValueField id="template-description" label="Kurzbeschreibung" hint="" problem="">
          <TextInput
            id="template-description"
            kind="text"
            value={template().description}
            problem=""
            onInput={(description) => changeTemplate(plans, (all) => ({ ...all, description }))}
          />
        </ValueField>
      </details>
      <Show when={runningNote(plans.library.content(), template().id)}>
        {(note) => <p class="plans-muted">{note()}</p>}
      </Show>
      <WeekSwitcher
        view={weekView(template(), weekIndex(), names())}
        onSelect={(index) => {
          setOpenWorkout(-1);
          changeDraft(plans, (draft) => ({ ...draft, weekIndex: index }));
        }}
      />
      <For each={listWorkoutRows(template(), weekIndex(), names())} keyed={false}>
        {(view, index) => (
          <WorkoutEditor
            id={`workout-${index}`}
            view={view()}
            isOpen={matches(openWorkout(), index)}
            canRemove={canRemoveWorkout(template(), place(index), scope())}
            removeDetail={removeWorkoutDetail(props.draft)}
            onToggle={() => setOpenWorkout((open) => toggled(open, index))}
            onRename={(name) =>
              changeTemplate(plans, (all) => renameWorkout(all, place(index), scope(), name))
            }
            onRemove={() => {
              setOpenWorkout(-1);
              changeTemplate(plans, (all) => removeWorkout(all, place(index), scope()));
            }}
            onAdd={() => props.onPickExercise(index)}
            onOpenEntry={(entryIndex) => {
              pickEntry(plans, index, entryIndex);
              props.onOpenEntry();
            }}
          />
        )}
      </For>
      <div class="button-row">
        <ActionButton
          kind="normal"
          label="+ Training"
          onPress={() => changeTemplate(plans, (all) => addWorkout(all, weekIndex(), scope()))}
        />
        <ActionButton
          kind="normal"
          label="+ Woche"
          onPress={() => changeTemplate(plans, addWeek)}
        />
      </div>
      <ConfirmedAction
        label="Woche löschen"
        question="Diese Woche löschen?"
        detail="Sie verschwindet mit allen ihren Trainings. Die Wochen danach rücken auf."
        confirmLabel="Löschen"
        problem=""
        isDisabled={matches(canRemoveWeek(template()), false)}
        onConfirm={() => {
          setOpenWorkout(-1);
          changeTemplate(plans, (all) => removeWeek(all, weekIndex()));
        }}
      />
      <p class="plans-strong">Änderungen gelten für</p>
      <ChoiceButtons
        label="Änderungen gelten für"
        options={scopeNames}
        chosen={scope()}
        onChoose={(next) => changeDraft(plans, (draft) => ({ ...draft, scope: next }))}
      />
      <div role="status">
        <Show when={issues().title}>
          <p class="field-problem">{issues().title}</p>
        </Show>
      </div>
      <IssueList issues={issues().issues} />
      <Show when={problem()}>
        <p role="alert">{problemText("Nicht gespeichert.", problem())}</p>
      </Show>
      <div class="button-group page-buttons">
        <ActionButton
          kind="main"
          label="Speichern"
          isBusy={isSaving()}
          onPress={() => {
            setChecked(true);
            runStep(findSaveStep(props.draft, plans.library.content()), {
              correct: () => undefined,
              ask: () => setQuestion("replace"),
              save,
            });
          }}
        />
        <ActionButton
          kind="quiet"
          label="Abbrechen"
          isBusy={isSaving()}
          onPress={() =>
            runStep(cancelStep(props.draft), {
              ask: () => setQuestion("discard"),
              leave: () => void leaveDraft(plans, props.onClose),
            })
          }
        />
      </div>
      <Show when={matches(question(), "replace")}>
        <ConfirmDialog
          question="Trotzdem speichern?"
          detail="Das gespeicherte Template wurde inzwischen geändert oder gelöscht. Dein Entwurf gilt dann stattdessen."
          confirmLabel="Speichern"
          onConfirm={save}
          onCancel={() => setQuestion("none")}
        />
      </Show>
      <Show when={matches(question(), "discard")}>
        <ConfirmDialog
          question="Entwurf verwerfen?"
          detail="Alles, was noch nicht gespeichert ist, geht verloren."
          confirmLabel="Verwerfen"
          onConfirm={() => void leaveDraft(plans, props.onClose)}
          onCancel={() => setQuestion("none")}
        />
      </Show>
    </>
  );
}
