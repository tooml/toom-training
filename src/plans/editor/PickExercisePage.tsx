import "../plans.css";
import "./editor.css";
import { createSignal, For, Show } from "solid-js";
import { ActionButton, AreaHeader, ChoiceDialog, type Exercise, type ExerciseKind } from "../../shared";
import { kindNames } from "../library";
import { usePlans } from "../plansStore";
import { runStep } from "../runStep";
import { TextInput } from "../TextInput";
import { ValueField } from "../ValueField";
import { listExercises, type TemplateDraft } from "./draft";
import { createId, pickNewEntry } from "./draftActions";
import {
  chooseAddStep,
  createExercise,
  emptyListText,
  findSameName,
  listKinds,
  nameProblem,
  sameNameDetail,
  searchExercises,
} from "./exerciseSearch";
import { SelectField } from "./SelectField";

type PickExercisePageProps = {
  readonly workoutIndex: number;
  readonly onPicked: () => void;
  readonly onClose: () => void;
};

/** Wählt eine Übung für ein Training oder legt eine neue an. */
export function PickExercisePage(props: PickExercisePageProps) {
  const plans = usePlans();
  return (
    <main class="area plans-page">
      <AreaHeader title="Übung wählen" />
      <Show when={plans.drafts.read()}>
        {(draft) => (
          <ExercisePicker
            draft={draft()}
            onPick={(exercise) => {
              pickNewEntry(plans, props.workoutIndex, exercise);
              props.onPicked();
            }}
          />
        )}
      </Show>
      <ActionButton kind="quiet" label="Abbrechen" onPress={() => props.onClose()} />
    </main>
  );
}

type ExercisePickerProps = {
  readonly draft: TemplateDraft;
  readonly onPick: (exercise: Exercise) => void;
};

function ExercisePicker(props: ExercisePickerProps) {
  const plans = usePlans();
  const [search, setSearch] = createSignal("");
  const [name, setName] = createSignal("");
  const [kind, setKind] = createSignal<ExerciseKind>("weightReps");
  const [isChecked, setChecked] = createSignal(false);
  const [isAsking, setAsking] = createSignal(false);
  const all = () => listExercises(plans.library.content(), props.draft.template);
  const found = () => searchExercises(all(), search());
  const same = () => findSameName(all(), name());
  const add = () => props.onPick(createExercise(createId(), name(), kind()));
  return (
    <>
      <ValueField id="exercise-search" label="Suchen" hint="" problem="">
        <TextInput
          id="exercise-search"
          kind="text"
          value={search()}
          problem=""
          onInput={setSearch}
        />
      </ValueField>
      <p class="plans-muted" role="status">
        {emptyListText(all(), found())}
      </p>
      <div class="exercise-list">
        <For each={found()}>
          {(exercise) => (
            <button type="button" class="entry-row" onClick={() => props.onPick(exercise)}>
              <span class="plans-strong">{exercise.name}</span>
              <span class="plans-muted">{kindNames[exercise.kind]}</span>
            </button>
          )}
        </For>
      </div>
      <section class="plans-card new-exercise">
        <h2 class="workout-title">Neue Übung</h2>
        <ValueField
          id="exercise-name"
          label="Name"
          hint=""
          problem={nameProblem(name(), isChecked())}
        >
          <TextInput
            id="exercise-name"
            kind="text"
            value={name()}
            problem={nameProblem(name(), isChecked())}
            onInput={setName}
          />
        </ValueField>
        <SelectField
          id="exercise-kind"
          label="Art"
          options={listKinds(kindNames)}
          chosen={kind()}
          onChoose={(next) => setKind(() => next)}
        />
        <ActionButton
          kind="normal"
          label="Anlegen"
          onPress={() => {
            setChecked(true);
            runStep(chooseAddStep(name(), same()), {
              correct: () => undefined,
              ask: () => setAsking(true),
              add,
            });
          }}
        />
      </section>
      <Show when={isAsking()}>
        <Show when={same()}>
          {(exercise) => (
            <ChoiceDialog
              question="Diese Übung gibt es schon"
              detail={sameNameDetail(exercise(), kindNames[exercise().kind])}
              firstLabel="Vorhandene nehmen"
              secondLabel="Trotzdem neu anlegen"
              onFirst={() => props.onPick(exercise())}
              onSecond={add}
              onCancel={() => setAsking(false)}
            />
          )}
        </Show>
      </Show>
    </>
  );
}
