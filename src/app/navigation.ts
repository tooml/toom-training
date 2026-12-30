import { createContext, createStore, useContext } from "solid-js";
import type { AreaId } from "./areas";

export type Navigation = {
  readonly state: { readonly areaId: AreaId };
  readonly show: (id: AreaId) => void;
};

export const NavigationContext = createContext<Navigation>();

export function createNavigation(initial: AreaId): Navigation {
  const [state, setState] = createStore<{ areaId: AreaId }>({ areaId: initial });
  return {
    state,
    show: (id) =>
      setState((draft) => {
        draft.areaId = id;
      }),
  };
}

export function useNavigation(): Navigation {
  return useContext(NavigationContext);
}
