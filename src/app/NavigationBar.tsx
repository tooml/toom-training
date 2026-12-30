import { For } from "solid-js";
import type { Area, AreaId } from "./areas";
import { currentMarker } from "./currentMarker";
import { NavigationItem } from "./NavigationItem";

type NavigationBarProps = {
  readonly areas: readonly Area[];
  readonly activeId: AreaId;
  readonly onSelect: (id: AreaId) => void;
};

export function NavigationBar(props: NavigationBarProps) {
  return (
    <nav class="navigation-bar" aria-label="Bereiche">
      <For each={props.areas}>
        {(area) => (
          <NavigationItem
            label={area.title}
            current={currentMarker(area.id, props.activeId)}
            onSelect={() => props.onSelect(area.id)}
          />
        )}
      </For>
    </nav>
  );
}
