import { afterEach, expect, test, vi } from "vitest";
import { emptyContent } from "../shared";
import { callGithub, type GithubReply } from "./github";
import { acceptMissing, privacyProblem, readRemoteFile, replyProblem } from "./githubReplies";
import { readRequest, uploadRequest } from "./githubRequests";
import { nextSnapshot, serializeSnapshot } from "./snapshot";

afterEach(() => vi.unstubAllGlobals());

const token = "github_pat_ERFUNDEN";
const stamp = { id: "a", savedAt: "2027-01-01T12:00:00.000Z" };
const snapshot = nextSnapshot(
  undefined,
  { ...emptyContent, exercises: [{ id: "a", name: "Grüße 💪", kind: "check" }] },
  stamp,
);

function reply(status: number, body?: unknown, isLimited = false): GithubReply {
  return { status, body, isLimited };
}

function file(text: string): GithubReply {
  const { content } = uploadRequest("k/n", text, undefined).body as { content: string };
  return reply(200, { sha: "s", encoding: "base64", content: content.replace(/(.{60})/g, "$1\n") });
}

test("Jede Antwort von GitHub führt zum passenden Problem", () => {
  const cases = [
    [0, "offline"],
    [200, "none"],
    [201, "none"],
    [401, "token"],
    [403, "forbidden"],
    [404, "notFound"],
    [409, "failed"],
    [422, "failed"],
    [429, "busy"],
    [503, "busy"],
  ] as const;
  for (const [status, problem] of cases) expect(replyProblem(reply(status))).toBe(problem);
  expect(replyProblem(reply(403, undefined, true))).toBe("busy");
});

test("Im Zweifel gilt ein Repo als öffentlich", () => {
  expect(privacyProblem(reply(200, { private: true }))).toBe("none");
  for (const body of [{ private: false }, { private: "true" }, {}, undefined]) {
    expect(privacyProblem(reply(200, body))).toBe("public");
  }
});

test("Ein Stand kommt mit Umlauten und Emojis unverändert zurück", () => {
  expect(readRemoteFile(file(serializeSnapshot(snapshot)))).toEqual({
    condition: "valid",
    snapshot,
    sha: "s",
  });
});

test("Eine Sicherung mit dem alten Testeintrag bleibt lesbar", () => {
  const old = { ...snapshot, format: 1, content: { testEntry: "Alt" } };
  expect(readRemoteFile(file(JSON.stringify(old)))).toEqual({
    condition: "valid",
    snapshot: { ...snapshot, content: emptyContent },
    sha: "s",
  });
});

test("Fehlende, beschädigte und zu neue Sicherungen werden unterschieden", () => {
  expect(readRemoteFile(acceptMissing(reply(404))).condition).toBe("missing");
  expect(readRemoteFile(file(" \n")).condition).toBe("missing");
  for (const text of ["{", "null", "[]", '{"format":1}', '{"format":2}', '{"format":3}', serializeSnapshot(snapshot).slice(0, 60)]) {
    expect(readRemoteFile(file(text))).toMatchObject({ condition: "damaged", sha: "s" });
  }
  expect(readRemoteFile(file('{"format":4}')).condition).toBe("tooNew");
});

test("Eine nicht mitgelieferte Datei gilt nicht als beschädigt", () => {
  expect(() => readRemoteFile(reply(200, { sha: "s", encoding: "none", content: "" }))).toThrow();
});

test("Ersetzt wird nur die bekannte Fassung", () => {
  expect(uploadRequest("k/n", "x", undefined).body).not.toHaveProperty("sha");
  expect(uploadRequest("k/n", "x", "s").body).toMatchObject({ sha: "s", message: "Sicherung" });
});

test("Der Token steht nur in der Kopfzeile", async () => {
  const fetching = vi.fn(async (_url: string, _options: RequestInit) => new Response('{"a":1}'));
  vi.stubGlobal("fetch", fetching);
  expect(await callGithub(token, readRequest("k/n"))).toEqual(reply(200, { a: 1 }));
  const [url, { headers, ...options }] = fetching.mock.calls[0]!;
  expect(headers).toMatchObject({ Authorization: `Bearer ${token}` });
  expect(url + JSON.stringify(options)).not.toContain(token);
  expect(url.startsWith("https://api.github.com/repos/k/n/")).toBe(true);
});

test("Ohne Internet kommt eine Antwort statt eines Fehlers", async () => {
  vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
  expect(await callGithub(token, readRequest("k/n"))).toEqual(reply(0));
});
