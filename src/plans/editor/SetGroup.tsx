import { Show } from "solid-js";
import { ActionButton } from "../../shared";
import type { SetGroupView } from "./editorView";
import { FieldProblem } from "./FieldProblem";
import { NumberField } from "./NumberField";
import type { Reference } from "./references";
import { SelectField } from "./SelectField";
import type { SetForm, SetProblems } from "./setForm";

const repsKinds = [
  { id: "number", name: "Zahl" },
  { id: "range", name: "Bereich" },
  { id: "max", name: "So viele wie möglich" },
] as const;

const weightKinds = [
  { id: "none", name: "Ohne Vorgabe" },
  { id: "fixed", name: "Feste kg" },
  { id: "percent", name: "Prozent vom 1RM" },
] as const;

type SetGroupProps = {
  readonly view: SetGroupView;
  readonly form: SetForm;
  readonly problems: SetProblems;
  readonly references: readonly Reference[];
  readonly isOnly: boolean;
  readonly onChange: (patch: Partial<SetForm>) => void;
  readonly onRemove: () => void;
};

/** Die Felder einer Satzgruppe. Was es bei der Art der Übung nicht gibt, fehlt. */
export function SetGroup(props: SetGroupProps) {
  const id = (field: string) => `${props.view.id}-${field}`;
  return (
    <section class="plans-card set-group" aria-label={props.view.title}>
      <div class="field-row">
        <SelectField
          id={id("type")}
          label="Art"
          options={props.view.types}
          chosen={props.form.type}
          onChoose={(type) => props.onChange({ type: type as SetForm["type"] })}
        />
        <NumberField
          id={id("count")}
          label="Sätze"
          value={props.form.count}
          problem={props.problems.count}
          onInput={(count) => props.onChange({ count })}
        />
      </div>
      <FieldProblem id={id("count")} text={props.problems.count} />
      <div class="field-row">
        <Show when={props.view.hasRepsChoice}>
          <SelectField
            id={id("repsKind")}
            label="Wiederholungen"
            options={repsKinds}
            chosen={props.form.repsKind as (typeof repsKinds)[number]["id"]}
            onChoose={(repsKind) => props.onChange({ repsKind })}
          />
        </Show>
        <Show when={props.view.hasReps}>
          <NumberField
            id={id("reps")}
            label={props.view.repsLabel}
            value={props.form.reps}
            problem={props.problems.reps}
            onInput={(reps) => props.onChange({ reps })}
          />
        </Show>
        <Show when={props.view.hasRepsTo}>
          <NumberField
            id={id("repsTo")}
            label="Bis"
            value={props.form.repsTo}
            problem=""
            onInput={(repsTo) => props.onChange({ repsTo })}
          />
        </Show>
        <Show when={props.view.hasMeters}>
          <NumberField
            id={id("meters")}
            label="Strecke in m"
            value={props.form.meters}
            problem={props.problems.meters}
            onInput={(meters) => props.onChange({ meters })}
          />
        </Show>
        <Show when={props.view.hasSeconds}>
          <NumberField
            id={id("seconds")}
            label={props.view.secondsLabel}
            value={props.form.seconds}
            problem={props.problems.seconds}
            onInput={(seconds) => props.onChange({ seconds })}
          />
        </Show>
      </div>
      <FieldProblem id={id("reps")} text={props.problems.reps} />
      <FieldProblem id={id("meters")} text={props.problems.meters} />
      <FieldProblem id={id("seconds")} text={props.problems.seconds} />
      <div class="field-row">
        <Show when={props.view.hasWeightChoice}>
          <SelectField
            id={id("weightKind")}
            label="Gewicht"
            options={weightKinds}
            chosen={props.form.weightKind as (typeof weightKinds)[number]["id"]}
            onChoose={(weightKind) => props.onChange({ weightKind })}
          />
        </Show>
        <Show when={props.view.hasKg}>
          <NumberField
            id={id("weight")}
            label="kg"
            value={props.form.kg}
            problem={props.problems.weight}
            onInput={(kg) => props.onChange({ kg })}
          />
        </Show>
        <Show when={props.view.hasPercent}>
          <NumberField
            id={id("weight")}
            label="Prozent"
            value={props.form.percent}
            problem={props.problems.weight}
            onInput={(percent) => props.onChange({ percent })}
          />
          <SelectField
            id={id("reference")}
            label="Bezug"
            options={props.references}
            chosen={props.form.reference}
            onChoose={(reference) => props.onChange({ reference })}
          />
        </Show>
      </div>
      <FieldProblem id={id("weight")} text={props.problems.weight} />
      <Show when={props.view.hasRir}>
        <div class="field-row">
          <NumberField
            id={id("rir")}
            label="Reserve (RIR)"
            value={props.form.rir}
            problem={props.problems.rir}
            onInput={(rir) => props.onChange({ rir })}
          />
          <NumberField
            id={id("rirTo")}
            label="Bis (freiwillig)"
            value={props.form.rirTo}
            problem=""
            onInput={(rirTo) => props.onChange({ rirTo })}
          />
        </div>
        <FieldProblem id={id("rir")} text={props.problems.rir} />
      </Show>
      <Show when={props.view.kept}>
        <p class="plans-muted">{props.view.kept}</p>
      </Show>
      <ActionButton
        kind="quiet"
        label="Satzgruppe entfernen"
        isDisabled={props.isOnly}
        onPress={() => props.onRemove()}
      />
    </section>
  );
}
