import { For } from "solid-js";
import type { Issue } from "./issue";

type IssueListProps = { readonly issues: readonly Issue[] };

export function IssueList(props: IssueListProps) {
  return (
    <ul class="issue-list">
      <For each={props.issues}>
        {(issue) => (
          <li class="plans-card">
            <p class="plans-strong">{issue.place}</p>
            <p>{issue.text}</p>
          </li>
        )}
      </For>
    </ul>
  );
}
