import { expect, test } from "vitest";
import { createQueue, dispatch, type Failure, guard } from "./flow";

test("Ein Fehler wird mit Name und Meldung gemeldet", async () => {
  const failures: Failure[] = [];
  await guard(
    () => Promise.reject(new DOMException("Gesperrt", "SecurityError")),
    (failure) => failures.push(failure),
  );
  expect(failures).toEqual([{ name: "SecurityError", message: "Gesperrt" }]);
});

test("Nur die passende Aktion läuft", async () => {
  const calls: string[] = [];
  const key = "b" as "a" | "b";
  await dispatch(key, { a: () => void calls.push("a"), b: () => void calls.push("b") });
  expect(calls).toEqual(["b"]);
});

test("Aufgaben laufen nacheinander, höchstens eine wartet", async () => {
  const queue = createQueue();
  const log: string[] = [];
  const task = (name: string) => async () => {
    log.push(`${name} beginnt`);
    await new Promise((resolve) => setTimeout(resolve, 5));
    log.push(`${name} fertig`);
  };
  const first = queue(task("1"));
  await Promise.resolve();
  const second = queue(task("2"));
  const third = queue(task("3"));
  await Promise.all([first, second, third]);
  expect(log).toEqual(["1 beginnt", "1 fertig", "2 beginnt", "2 fertig"]);
});

test("Nach einem Fehler läuft die nächste Aufgabe", async () => {
  const queue = createQueue();
  await expect(queue(() => Promise.reject(new Error("kaputt")))).rejects.toThrow("kaputt");
  let hasRun = false;
  await queue(async () => {
    hasRun = true;
  });
  expect(hasRun).toBe(true);
});
