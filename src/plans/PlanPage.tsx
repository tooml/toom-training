import "./plans.css";
import { createSignal, For, Show } from "solid-js";
import type { Plan } from "../shared";
import { ActionButton, AreaHeader } from "../shared";
import { EndPlan } from "./EndPlan";
import { canChangeValues, listWeekRows, planStatusView } from "./planCardView";
import { usePlans } from "./plansStore";
import {
  findPlan,
  nextPosition,
  plannedWorkouts,
  togglePosition,
  type WorkoutPosition,
} from "./planView";
import { ResumePlan } from "./ResumePlan";
import { WeekRow } from "./WeekRow";
import { WorkoutCard } from "./WorkoutCard";

type PlanPageProps = {
  readonly planId: string;
  readonly onChangeValues: () => void;
  readonly onClose: () => void;
};

/** Zeigt einen Plan mit ausgerechneten Gewichten. */
export function PlanPage(props: PlanPageProps) {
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
        {(plan) => (
          <>
            <PlanWeeks plan={plan()} />
            <div class="button-pair page-buttons">
              <Show
                when={status(plan()).isRunning}
                fallback={<ResumePlan planId={plan().id} />}
              >
                <EndPlan />
              </Show>
              <Show when={canChangeValues(plan())}>
                <ActionButton
                  kind="normal"
                  label="Grundlagen ändern"
                  onPress={() => props.onChangeValues()}
                />
              </Show>
            </div>
          </>
        )}
      </Show>
    </main>
  );
}

type PlanWeeksProps = { readonly plan: Plan };

function PlanWeeks(props: PlanWeeksProps) {
  const [open, setOpen] = createSignal<WorkoutPosition | undefined>(undefined);
  const rows = () => listWeekRows(props.plan, nextPosition(props.plan), open());
  return (
    <>
      <p class="plan-status">
        <span class="plan-badge">{status(props.plan).badge}</span>
        <span class="plans-muted">{status(props.plan).position}</span>
      </p>
      <AreaHeader title={props.plan.template.name} />
      <p class="plans-muted">{status(props.plan).period}</p>
      <For each={rows()} keyed={false}>
        {(row) => (
          <WeekRow
            view={row()}
            onSelect={(position) => setOpen((current) => togglePosition(current, position))}
          >
            <Show when={row().isOpen}>
              <For each={plannedWorkouts(props.plan, open())}>
                {(workout) => <WorkoutCard view={workout} />}
              </For>
            </Show>
          </WeekRow>
        )}
      </For>
    </>
  );
}

function status(plan: Plan) {
  const next = nextPosition(plan);
  return planStatusView(plan, next);
}
