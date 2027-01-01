import "../plans.css";
import "./editor.css";
import { createSignal, For, Show } from "solid-js";
import { ActionButton, AreaHeader, ConfirmDialog, matches } from "../../shared";
import { ConfirmedAction } from "../ConfirmedAction";
import { usePlans } from "../plansStore";
import { runStep } from "../runStep";
import { secondsText } from "../setText";
import { StepButton } from "../StepButton";
import { collectNames } from "../templateView";
import { listDraftReferences, listOverwrittenWeeks, type OpenEntry, type TemplateDraft } from "./draft";
import {
  applyAndLeave,
  cancelEntry,
  changeForm,
  moveEntryBy,
  removeAndLeave,
} from "./draftActions";
import {
  chooseApplyStep,
  correctionNote,
  entryInfo,
  overwriteText,
  setGroupView,
  shownProblems,
} from "./editorView";
import { KeptDetails } from "./KeptDetails";
import { SetGroup } from "./SetGroup";
import {
  findEntryProblems,
  hasProblems,
  withAddedSet,
  withChangedSet,
  withoutSet,
  withRestStep,
} from "./setForm";

type EntryPageProps = { readonly onClose: () => Promise<void> };

/** Bearbeitet eine Übung des Entwurfs. */
export function EntryPage(props: EntryPageProps) {
  const plans = usePlans();
  return (
    <main class="area plans-page">
      <Show when={plans.drafts.read()}>
        {(draft) => (
          <Show
            when={draft().entry}
            fallback={
              <>
                <p>Hier ist keine Übung offen.</p>
                <ActionButton
                  kind="normal"
                  label="Zum Template"
                  onPress={() => void props.onClose()}
                />
              </>
            }
          >
            {(entry) => <EntryForm draft={draft()} entry={entry()} onClose={props.onClose} />}
          </Show>
        )}
      </Show>
    </main>
  );
}

type EntryFormProps = EntryPageProps & {
  readonly draft: TemplateDraft;
  readonly entry: OpenEntry;
};

function EntryForm(props: EntryFormProps) {
  const plans = usePlans();
  const [isChecked, setChecked] = createSignal(false);
  const [isAsking, setAsking] = createSignal(false);
  const names = () => collectNames(plans.library.content(), props.draft.template);
  const info = () => entryInfo(props.draft, props.entry, names());
  const references = () =>
    listDraftReferences(plans.library.content(), props.draft.template, props.entry.exercise);
  const problems = () => findEntryProblems(props.entry.form, props.entry.exercise.kind);
  const weeks = () => listOverwrittenWeeks(props.draft, props.entry);
  const apply = () => applyAndLeave(plans, props.onClose);
  return (
    <>
      <p class="plans-muted">{info().position}</p>
      <AreaHeader title={props.entry.exercise.name} />
      <p>{info().scope}</p>
      <KeptDetails partner={info().partner} note={info().note} warmup={info().warmup} />
      <h2 class="plans-heading">Sätze</h2>
      <For each={props.entry.form.sets} keyed={false}>
        {(form, index) => (
          <SetGroup
            view={setGroupView(form(), index, props.entry, names())}
            form={form()}
            problems={shownProblems(problems(), index, isChecked())}
            references={references()}
            isOnly={matches(props.entry.form.sets.length, 1)}
            onChange={(patch) => changeForm(plans, (all) => withChangedSet(all, index, patch))}
            onRemove={() => changeForm(plans, (all) => withoutSet(all, index))}
          />
        )}
      </For>
      <ActionButton
        kind="normal"
        label="+ Satzgruppe"
        onPress={() => changeForm(plans, withAddedSet)}
      />
      <h2 class="plans-heading">Pause</h2>
      <div class="stepper rest-stepper">
        <StepButton
          sign="−"
          label="Pause verringern"
          onPress={() => changeForm(plans, (form) => withRestStep(form, -1))}
        />
        <p class="plans-strong" role="status">
          {secondsText(props.entry.form.restSeconds)}
        </p>
        <StepButton
          sign="+"
          label="Pause erhöhen"
          onPress={() => changeForm(plans, (form) => withRestStep(form, 1))}
        />
      </div>
      <Show when={info().isPlaced}>
        <div class="button-row">
          <ActionButton
            kind="normal"
            label="Nach oben"
            isDisabled={matches(info().canRaise, false)}
            onPress={() => moveEntryBy(plans, -1)}
          />
          <ActionButton
            kind="normal"
            label="Nach unten"
            isDisabled={matches(info().canLower, false)}
            onPress={() => moveEntryBy(plans, 1)}
          />
        </div>
        <ConfirmedAction
          label="Übung entfernen"
          question="Übung entfernen?"
          detail={info().removeDetail}
          confirmLabel="Entfernen"
          problem=""
          onConfirm={() => void removeAndLeave(plans, props.onClose)}
        />
      </Show>
      <p class="field-problem" role="status">
        {correctionNote(hasProblems(problems()), isChecked())}
      </p>
      <div class="button-group page-buttons">
        <ActionButton
          kind="main"
          label="Übernehmen"
          onPress={() => {
            setChecked(true);
            runStep(chooseApplyStep(hasProblems(problems()), weeks()), {
              correct: () => undefined,
              ask: () => setAsking(true),
              apply: () => void apply(),
            });
          }}
        />
        <ActionButton
          kind="quiet"
          label="Abbrechen"
          onPress={() => void cancelEntry(plans, props.onClose)}
        />
      </div>
      <Show when={isAsking()}>
        <ConfirmDialog
          question="Andere Wochen überschreiben?"
          detail={overwriteText(weeks())}
          confirmLabel="Überschreiben"
          onConfirm={() => {
            setAsking(false);
            void apply();
          }}
          onCancel={() => setAsking(false)}
        />
      </Show>
    </>
  );
}
