import { onSettled } from "solid-js";

export function whenShown(action: () => void): void {
  onSettled(() => {
    action();
  });
}

export function whenOnline(action: () => void): void {
  onSettled(() => {
    window.addEventListener("online", action);
    return () => window.removeEventListener("online", action);
  });
}

/** Meldet jede Rückkehr in die App, z. B. nach dem Entsperren des Handys. */
export function whenReturned(action: () => void): void {
  onSettled(() => {
    const listener = () => {
      if (document.visibilityState === "visible") action();
    };
    document.addEventListener("visibilitychange", listener);
    return () => document.removeEventListener("visibilitychange", listener);
  });
}

/** Meldet jedes Verlassen der App, auch vor dem Schließen. */
export function whenLeft(action: () => void): void {
  onSettled(() => {
    const listener = () => {
      if (document.visibilityState === "hidden") action();
    };
    document.addEventListener("visibilitychange", listener);
    return () => document.removeEventListener("visibilitychange", listener);
  });
}
