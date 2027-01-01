import { expect, test } from "vitest";
import { cleanConnection, connectionProblem } from "./connection";

const token = "github_pat_ERFUNDEN_123";

test("Eine kopierte Adresse wird auf Konto und Name gekürzt", () => {
  for (const repo of [" konto/name ", "https://github.com/konto/name/", "github.com/konto/name.git"]) {
    expect(cleanConnection({ repo, token: ` ${token}\n` })).toEqual({ repo: "konto/name", token });
  }
});

test("Nur vollständige Angaben werden angenommen", () => {
  expect(connectionProblem({ repo: "konto/name.mit-punkt_1", token })).toBe("none");
  for (const repo of ["", "name", "konto/", "konto/..", "a/b/c", "konto/na me", "konto/x?y=1"]) {
    expect(connectionProblem({ repo, token })).toBe("badRepo");
  }
});

test("Token mit Zugriff auf alle Repos werden abgelehnt", () => {
  const repo = "konto/name";
  expect(connectionProblem({ repo, token: "ghp_erfunden" })).toBe("oldToken");
  expect(connectionProblem({ repo, token: "0123456789abcdef".repeat(3).slice(0, 40) })).toBe("oldToken");
  for (const wrong of ["", "passwort", "github_pat_mit leer", "github_pat_ä"]) {
    expect(connectionProblem({ repo, token: wrong })).toBe("badToken");
  }
});
