import { For } from "solid-js";
import { ExerciseEntry } from "./ExerciseEntry";
import type { WorkoutView } from "./templateView";

type WorkoutCardProps = { readonly view: WorkoutView };

export function WorkoutCard(props: WorkoutCardProps) {
  return (
    <section class="plans-card">
      <h2 class="workout-title">{props.view.title}</h2>
      <For each={props.view.entries}>{(entry) => <ExerciseEntry view={entry} />}</For>
    </section>
  );
}
