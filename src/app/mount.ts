import { createComponent, render } from "@solidjs/web";
import type { Component } from "solid-js";

export function mount(view: Component, elementId: string): void {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element #${elementId} fehlt in der Seite`);
  }
  render(() => createComponent(view, {}), element);
}
