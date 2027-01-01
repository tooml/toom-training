import "./plans.css";
import "./editor/editor.css";
import { createSignal, For, Show } from "solid-js";
import type { Template } from "../shared";
import { ActionButton, AreaHeader } from "../shared";
import { DeleteTemplate } from "./DeleteTemplate";
import { startCopy, startEditing } from "./editor/draftActions";
import { DraftAction } from "./editor/DraftAction";
import { usePlans } from "./plansStore";
import { collectNames, findTemplate, weekView } from "./templateView";
import { WeekSwitcher } from "./WeekSwitcher";
import { WorkoutCard } from "./WorkoutCard";

type TemplatePageProps = {
  readonly templateId: string;
  readonly onOpenEditor: () => void;
  readonly onOpenEntry: () => void;
  readonly onClose: () => void;
};

/** Zeigt ein gespeichertes Template Woche für Woche. */
export function TemplatePage(props: TemplatePageProps) {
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
        {(template) => (
          <>
            <TemplateWeeks template={template()} />
            <div class="button-row">
              <DraftAction
                label="Bearbeiten"
                onStart={() => {
                  startEditing(plans, props.templateId);
                  props.onOpenEditor();
                }}
                onOpenEditor={props.onOpenEditor}
                onOpenEntry={props.onOpenEntry}
              />
              <DraftAction
                label="Kopieren"
                onStart={() => {
                  startCopy(plans, props.templateId);
                  props.onOpenEditor();
                }}
                onOpenEditor={props.onOpenEditor}
                onOpenEntry={props.onOpenEntry}
              />
            </div>
            <DeleteTemplate templateId={props.templateId} onDeleted={props.onClose} />
          </>
        )}
      </Show>
    </main>
  );
}

type TemplateWeeksProps = { readonly template: Template };

function TemplateWeeks(props: TemplateWeeksProps) {
  const plans = usePlans();
  const [weekIndex, selectWeek] = createSignal(0);
  const names = () => collectNames(plans.library.content(), props.template);
  const week = () => weekView(props.template, weekIndex(), names());
  return (
    <>
      <AreaHeader title={props.template.name} />
      <ul class="goal-list">
        <For each={props.template.goals}>
          {(goal) => (
            <li>
              {goal.name}, {goal.target}
            </li>
          )}
        </For>
      </ul>
      <WeekSwitcher view={week()} onSelect={selectWeek} />
      <For each={week().workouts}>{(workout) => <WorkoutCard view={workout} />}</For>
    </>
  );
}
