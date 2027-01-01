import { expect, test } from "vitest";
import { attempt, noNotice, permissionNotice } from "./notice";

const options = { failureText: "Hat nicht geklappt.", silentError: "AbortError" };

test("Eine gelungene Aktion liefert ihre eigene Meldung", async () => {
  const notice = permissionNotice("granted");
  expect(await attempt(async () => notice, options)).toEqual(notice);
});

test("Ein Fehler wird mit der technischen Meldung gezeigt", async () => {
  const action = () => Promise.reject(new DOMException("Ordner gesperrt", "SecurityError"));
  expect(await attempt(action, options)).toEqual({
    kind: "error",
    text: "Hat nicht geklappt.",
    detail: "SecurityError: Ordner gesperrt",
  });
});

test("Eine abgebrochene Auswahl bleibt ohne Meldung", async () => {
  const action = () => Promise.reject(new DOMException("Abgebrochen", "AbortError"));
  expect(await attempt(action, options)).toEqual(noNotice);
});

test("Ohne Ausnahme wird auch ein Abbruch gemeldet", async () => {
  const action = () => Promise.reject(new DOMException("Abgebrochen", "AbortError"));
  const notice = await attempt(action, { failureText: "Hat nicht geklappt." });
  expect(notice.kind).toBe("error");
});

test("Ein bekannter Fehler bekommt seinen eigenen Text", async () => {
  const action = () => Promise.reject(new DOMException("Fehlt", "NotFoundError"));
  const knownErrors = { NotFoundError: "Keine Testdatei gefunden." };
  const notice = await attempt(action, { failureText: "Hat nicht geklappt.", knownErrors });
  expect(notice.text).toBe("Keine Testdatei gefunden.");
});

test("Nur eine erteilte Erlaubnis ist ein Erfolg", () => {
  expect(permissionNotice("granted").kind).toBe("success");
  expect(permissionNotice("prompt").kind).toBe("error");
  expect(permissionNotice("denied").kind).toBe("error");
});
