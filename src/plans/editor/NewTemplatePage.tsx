import "../plans.css";
import "./editor.css";
import { createSignal, For } from "solid-js";
import { ActionButton, AreaHeader } from "../../shared";
import { usePlans } from "../plansStore";
import { runStep } from "../runStep";
import { StepButton } from "../StepButton";
import { TextInput } from "../TextInput";
import { ValueField } from "../ValueField";
import { startNew } from "./draftActions";
import {
  createStep,
  emptyTemplateForm,
  findFormProblems,
  type NewTemplateForm,
  pickProblems,
  readForm,
  steppedCount,
} from "./newTemplateForm";

const textFields = [
  { id: "name", label: "Name" },
  { id: "description", label: "Kurzbeschreibung" },
] as const;

const countFields = [
  { id: "weeks", label: "Wochen" },
  { id: "workouts", label: "Trainings pro Woche" },
] as const;

type NewTemplatePageProps = {
  readonly onCreated: () => void;
  readonly onClose: () => void;
};

/** Die ersten Angaben eines neuen Templates. Danach geht es im Editor weiter. */
export function NewTemplatePage(props: NewTemplatePageProps) {
  const plans = usePlans();
  const [form, setForm] = createSignal<NewTemplateForm>(emptyTemplateForm);
  const [isChecked, setChecked] = createSignal(false);
  const problems = () => pickProblems(findFormProblems(form()), isChecked());
  const change = (patch: Partial<NewTemplateForm>) => setForm((all) => ({ ...all, ...patch }));
  return (
    <main class="area plans-page">
      <AreaHeader title="Neues Template" />
      <For each={textFields}>
        {({ id, label }) => (
          <ValueField id={`new-${id}`} label={label} hint="" problem={problems()[id]}>
            <TextInput
              id={`new-${id}`}
              kind="text"
              value={form()[id]}
              problem={problems()[id]}
              onInput={(text) => change({ [id]: text })}
            />
          </ValueField>
        )}
      </For>
      <For each={countFields}>
        {({ id, label }) => (
          <ValueField id={`new-${id}`} label={label} hint="" problem={problems()[id]}>
            <div class="stepper">
              <StepButton
                sign="−"
                label={`${label} verringern`}
                onPress={() => change({ [id]: steppedCount(id, form()[id], -1) })}
              />
              <TextInput
                id={`new-${id}`}
                kind="number"
                value={form()[id]}
                problem={problems()[id]}
                onInput={(text) => change({ [id]: text })}
              />
              <StepButton
                sign="+"
                label={`${label} erhöhen`}
                onPress={() => change({ [id]: steppedCount(id, form()[id], 1) })}
              />
            </div>
          </ValueField>
        )}
      </For>
      <div class="button-group page-buttons">
        <ActionButton
          kind="main"
          label="Weiter"
          onPress={() => {
            setChecked(true);
            runStep(createStep(findFormProblems(form())), {
              correct: () => undefined,
              create: () => {
                startNew(plans, readForm(form()));
                props.onCreated();
              },
            });
          }}
        />
        <ActionButton kind="quiet" label="Abbrechen" onPress={() => props.onClose()} />
      </div>
    </main>
  );
}
