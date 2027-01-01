import { afterEach, expect, test, vi } from "vitest";
import { emptyContent } from "../shared";
import { uploadRequest } from "./githubRequests";
import { readRemote } from "./remoteReading";
import { nextSnapshot, serializeSnapshot } from "./snapshot";

afterEach(() => vi.unstubAllGlobals());

const connection = { repo: "konto/name", token: "github_pat_ERFUNDEN" };
const snapshot = nextSnapshot(undefined, emptyContent, { id: "a", savedAt: "2027-01-01T12:00:00Z" });
const { content } = uploadRequest("k/n", serializeSnapshot(snapshot), undefined).body as {
  content: string;
};

function answerWith(replies: Readonly<Record<string, readonly [number, unknown]>>) {
  const fetching = vi.fn(async (url: string, _options: RequestInit) => {
    const [status, body] = replies[url.replace("https://api.github.com/repos/konto/name/", "")]!;
    return new Response(JSON.stringify(body), { status });
  });
  vi.stubGlobal("fetch", fetching);
  return fetching;
}

const file = "contents/toom-training-sicherung.json";

test("Kleine Sicherungen brauchen nur eine Anfrage", async () => {
  const fetching = answerWith({ [file]: [200, { sha: "s", encoding: "base64", content }] });
  expect(await readRemote(connection)).toEqual({ condition: "valid", snapshot, sha: "s" });
  expect(fetching).toHaveBeenCalledTimes(1);
  expect(fetching.mock.calls[0]![1].headers).toMatchObject({
    Accept: "application/vnd.github.object+json",
  });
});

test("Bei großen Sicherungen wird der Inhalt nachgeholt", async () => {
  answerWith({
    [file]: [200, { sha: "s", encoding: "none", content: "" }],
    "git/blobs/s": [200, { sha: "s", encoding: "base64", content }],
  });
  expect(await readRemote(connection)).toEqual({ condition: "valid", snapshot, sha: "s" });
});

test("Scheitert das Nachholen, gilt die Sicherung nicht als beschädigt", async () => {
  answerWith({
    [file]: [200, { sha: "s", encoding: "none", content: "" }],
    "git/blobs/s": [503, {}],
  });
  await expect(readRemote(connection)).rejects.toMatchObject({ name: "busy" });
});

test("Ohne Sicherung im Repo wird nichts nachgeholt", async () => {
  const fetching = answerWith({ [file]: [404, {}] });
  expect(await readRemote(connection)).toMatchObject({ condition: "missing" });
  expect(fetching).toHaveBeenCalledTimes(1);
});
