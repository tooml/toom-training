import "./plans.css";
import { createSignal, For, Show } from "solid-js";
import type { Template } from "../shared";
import { ActionButton, AreaHeader, ConfirmDialog } from "../shared";
import { startTemplate } from "./planActions";
import { findRunningPlan } from "./planLibrary";
import { usePlans } from "./plansStore";
import { problemText } from "./problemText";
import { runStep } from "./runStep";
import {
  chooseStartStep,
  dateProblem,
  emptyForm,
  needsCorrection,
  type StartForm,
  todayText,
  toggleWeekday,
} from "./startForm";
import {
  findAddedOnly,
  findValueProblems,
  problemOf,
  readValues,
  valueFieldView,
} from "./startValueInput";
import { findTemplate } from "./templateView";
import { TextInput } from "./TextInput";
import { ValueField } from "./ValueField";
import { WeekdayPicker } from "./WeekdayPicker";

type StartPlanPageProps = {
  readonly templateId: string;
  readonly onClose: () => void;
};

/** Macht aus einem Template mit eigenen Werten einen Plan. */
export function StartPlanPage(props: StartPlanPageProps) {
  const plans = usePlans();
  return (
    <main class="area plans-page">
      <Show
        when={findTemplate(plans.library.content(), props.templateId)}
        fallback={
          <>
            <p>Dieses Template gibt es nicht mehr.</p>
            <ActionButton kind="normal" label="Zu den Plänen" onPress={() => props.onClose()} />
          </>
        }
      >
        {(template) => <StartPlanForm template={template()} onClose={props.onClose} />}
      </Show>
    </main>
  );
}

type StartPlanFormProps = {
  readonly template: Template;
  readonly onClose: () => void;
};

function StartPlanForm(props: StartPlanFormProps) {
  const plans = usePlans();
  const [form, setForm] = createSignal<StartForm>(emptyForm(todayText()));
  const [isAsking, setAsking] = createSignal(false);
  const [isSaving, setSaving] = createSignal(false);
  const [problem, setProblem] = createSignal("");
  const patch = (change: Partial<StartForm>) => setForm((current) => ({ ...current, ...change }));
  const addedOnly = () => findAddedOnly(props.template);
  const problems = () => findValueProblems(props.template, form().texts);
  const running = () => findRunningPlan(plans.library.content());
  const step = () => chooseStartStep(form().startDate, problems(), running());
  const start = () => {
    setAsking(false);
    setSaving(true);
    startTemplate(
      plans,
      props.template.id,
      {
        startDate: form().startDate,
        weekdays: form().weekdays,
        startValues: readValues(props.template, form().texts),
      },
      props.onClose,
      (reason) => {
        setProblem(reason);
        setSaving(false);
      },
    );
  };
  return (
    <>
      <p class="plans-muted">{props.template.name}</p>
      <AreaHeader title="Plan starten" />
      <ValueField id="start-date" label="Startdatum" hint="" problem={dateProblem(form())}>
        <TextInput
          id="start-date"
          kind="date"
          value={form().startDate}
          problem={dateProblem(form())}
          onInput={(startDate) => patch({ startDate })}
        />
      </ValueField>
      <div class="value-field">
        <p class="plans-strong" id="weekday-label">
          Trainingstage
        </p>
        <WeekdayPicker
          chosen={form().weekdays}
          onToggle={(day) => patch({ weekdays: toggleWeekday(form().weekdays, day) })}
        />
        <p class="plans-muted">Freiwillig, nur zur Orientierung.</p>
      </div>
      <For each={props.template.startValues}>
        {(entry) => {
          const view = () =>
            valueFieldView(
              entry,
              form().texts[entry.id],
              problemOf(entry, form().texts, addedOnly()),
              form().isChecked,
            );
          return (
            <ValueField id={view().inputId} label={view().label} hint={view().hint} problem={view().problem}>
              <TextInput
                id={view().inputId}
                kind="number"
                value={view().text}
                problem={view().problem}
                onInput={(text) => patch({ texts: { ...form().texts, [entry.id]: text } })}
              />
            </ValueField>
          );
        }}
      </For>
      <p>Das Template bleibt unverändert.</p>
      <Show when={problem()}>
        <p role="alert">{problemText("Nicht gestartet.", problem())}</p>
      </Show>
      <Show when={needsCorrection(form(), step())}>
        <p role="alert" class="field-problem">
          Bitte prüfe die markierten Felder.
        </p>
      </Show>
      <div class="button-group page-buttons">
        <ActionButton
          kind="main"
          label="Plan starten"
          isBusy={isSaving()}
          onPress={() =>
            runStep(step(), {
              correct: () => patch({ isChecked: true }),
              ask: () => setAsking(true),
              start,
            })
          }
        />
        <ActionButton kind="quiet" label="Abbrechen" onPress={() => props.onClose()} />
      </div>
      <Show when={isAsking()}>
        <ConfirmDialog
          question="Laufenden Plan beenden?"
          detail="Es läuft schon ein Plan. Er wird beendet und lässt sich nicht fortsetzen, der neue startet."
          confirmLabel="Beenden und starten"
          onConfirm={start}
          onCancel={() => setAsking(false)}
        />
      </Show>
    </>
  );
}
