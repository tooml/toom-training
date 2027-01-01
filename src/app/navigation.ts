import { createContext, createStore, useContext } from "solid-js";
import type { Traveler } from "./browserHistory";
import type { Route } from "./route";

export type Navigation = {
  readonly state: Route;
  readonly show: (route: Route) => void;
  readonly travel: Traveler;
};

type Draft = { -readonly [Key in keyof Route]: Route[Key] };

export const NavigationContext = createContext<Navigation>();

export function createNavigation(initial: Route, travel: Traveler): Navigation {
  const [state, setState] = createStore<Draft>({ ...initial });
  return {
    state,
    travel,
    show: (route) =>
      setState((draft) => {
        draft.areaId = route.areaId;
        draft.pages = route.pages;
      }),
  };
}

export function useNavigation(): Navigation {
  return useContext(NavigationContext);
}
