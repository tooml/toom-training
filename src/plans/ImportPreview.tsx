import { For, Show } from "solid-js";
import type { ImportPreviewView } from "./importView";

type ImportPreviewProps = { readonly view: ImportPreviewView };

export function ImportPreview(props: ImportPreviewProps) {
  return (
    <>
      <p>{props.view.description}</p>
      <p class="plans-strong">{props.view.size}</p>
      <h2 class="plans-heading">Erste Woche</h2>
      <For each={props.view.workouts}>
        {(workout) => (
          <div class="plans-card">
            <p class="plans-strong">{workout.title}</p>
            <p>{workout.exercises}</p>
          </div>
        )}
      </For>
      <h2 class="plans-heading">Übungen</h2>
      <p>{props.view.newExercises}</p>
      <Show when={props.view.keptExercises}>
        <p>{props.view.keptExercises}</p>
      </Show>
      <h2 class="plans-heading">Beim Start gefragt</h2>
      <p>{props.view.startValues}</p>
    </>
  );
}
