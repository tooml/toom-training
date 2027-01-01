type InputAttributes = {
  readonly type: "text" | "date";
  readonly inputmode: "decimal" | undefined;
  readonly invalid: "true" | undefined;
  readonly problemId: string | undefined;
};

/** Zahlen sind ein Textfeld mit Zifferntastatur. Ein Zahlenfeld nähme je nach Handy kein Komma an. */
export function inputAttributes(
  id: string,
  kind: "number" | "date" | "text",
  problem: string,
): InputAttributes {
  return {
    type: kind === "date" ? "date" : "text",
    inputmode: kind === "number" ? "decimal" : undefined,
    invalid: problem ? "true" : undefined,
    problemId: problem ? `${id}-problem` : undefined,
  };
}
