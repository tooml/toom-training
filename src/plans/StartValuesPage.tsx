import "./plans.css";
import { createSignal, For, Show, untrack } from "solid-js";
import type { Plan, StartValue } from "../shared";
import { ActionButton, AreaHeader } from "../shared";
import { ChangePreview } from "./ChangePreview";
import { saveStartValues } from "./planActions";
import { currentStartValues } from "./planLibrary";
import { usePlans } from "./plansStore";
import { findPlan, nextPosition, plannedWorkouts, workoutsWith } from "./planView";
import { problemText } from "./problemText";
import { runStep } from "./runStep";
import {
  findAddedOnly,
  findValueProblems,
  problemOf,
  readValues,
  steppedText,
  textsOf,
  toValueMap,
  type ValueTexts,
  valueFieldView,
} from "./startValueInput";
import { StepButton } from "./StepButton";
import { TextInput } from "./TextInput";
import { ValueField } from "./ValueField";
import { chooseChangeStep, hasPreview, listChangedSets, previewNote } from "./valuePreview";

type StartValuesPageProps = {
  readonly planId: string;
  readonly onClose: () => void;
};

/** Ändert die Startwerte eines Plans. */
export function StartValuesPage(props: StartValuesPageProps) {
  const plans = usePlans();
  return (
    <main class="area plans-page">
      <Show
        when={findPlan(plans.library.content(), props.planId)}
        fallback={
          <>
            <p>Diesen Plan gibt es nicht mehr.</p>
            <ActionButton kind="normal" label="Zu den Plänen" onPress={() => props.onClose()} />
          </>
        }
      >
        {(plan) => <StartValuesForm plan={plan()} onClose={props.onClose} />}
      </Show>
    </main>
  );
}

type StartValuesFormProps = {
  readonly plan: Plan;
  readonly onClose: () => void;
};

function StartValuesForm(props: StartValuesFormProps) {
  const plans = usePlans();
  const current = () => currentStartValues(props.plan);
  // Die Eingabe beginnt mit den geltenden Werten und gehört danach nur noch dieser Seite.
  const [texts, setTexts] = createSignal<ValueTexts>(untrack(() => textsOf(current())));
  const [isSaving, setSaving] = createSignal(false);
  const [problem, setProblem] = createSignal("");
  const addedOnly = () => findAddedOnly(props.plan.template);
  const problems = () => findValueProblems(props.plan.template, texts());
  const values = () => readValues(props.plan.template, texts());
  const next = () => nextPosition(props.plan);
  const changes = () =>
    listChangedSets(
      plannedWorkouts(props.plan, next()),
      workoutsWith(props.plan, next(), toValueMap(values())),
    );
  const note = () => previewNote(problems(), changes());
  const setText = (id: string, text: string) => setTexts((all) => ({ ...all, [id]: text }));
  const stepBy = (entry: StartValue, direction: 1 | -1) =>
    setText(entry.id, steppedText(entry, texts()[entry.id], direction, addedOnly()));
  const save = () => {
    setSaving(true);
    saveStartValues(plans, props.plan.id, values(), props.onClose, (reason) => {
      setProblem(reason);
      setSaving(false);
    });
  };
  return (
    <>
      <p class="plans-muted">{props.plan.template.name}</p>
      <AreaHeader title="Grundlagen ändern" />
      <p>Neue Werte gelten für alle offenen Trainings.</p>
      <For each={props.plan.template.startValues}>
        {(entry) => {
          const view = () =>
            valueFieldView(
              entry,
              texts()[entry.id],
              problemOf(entry, texts(), addedOnly()),
              true,
            );
          return (
            <ValueField id={view().inputId} label={view().label} hint={view().hint} problem={view().problem}>
              <div class="stepper">
                <StepButton
                  sign="−"
                  label={view().lowerLabel}
                  onPress={() => stepBy(entry, -1)}
                />
                <TextInput
                  id={view().inputId}
                  kind="number"
                  value={view().text}
                  problem={view().problem}
                  onInput={(text) => setText(entry.id, text)}
                />
                <StepButton
                  sign="+"
                  label={view().raiseLabel}
                  onPress={() => stepBy(entry, 1)}
                />
              </div>
            </ValueField>
          );
        }}
      </For>
      <ChangePreview note={note()} isReady={hasPreview(note())} changes={changes()} />
      <Show when={problem()}>
        <p role="alert">{problemText("Nicht gespeichert.", problem())}</p>
      </Show>
      <div class="button-group page-buttons">
        <ActionButton
          kind="main"
          label="Übernehmen"
          isBusy={isSaving()}
          onPress={() =>
            runStep(chooseChangeStep(problems(), current(), values()), {
              correct: () => undefined,
              close: () => props.onClose(),
              save,
            })
          }
        />
        <ActionButton kind="quiet" label="Abbrechen" onPress={() => props.onClose()} />
      </div>
    </>
  );
}
