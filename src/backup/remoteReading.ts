import type { Connection } from "./connection";
import { inOrder } from "./flow";
import { callGithub, type GithubReply } from "./github";
import {
  acceptMissing,
  listOmittedFiles,
  readRemoteFile,
  type RemoteFile,
  replyProblem,
} from "./githubReplies";
import { blobRequest, readRequest } from "./githubRequests";
import { requireNoProblem } from "./problems";

/** Liest die Sicherung. Den Inhalt großer Dateien liefert GitHub erst auf eine zweite Anfrage. */
export async function readRemote(connection: Connection): Promise<RemoteFile> {
  const reply = await callGithub(connection.token, readRequest(connection.repo));
  const accepted = acceptMissing(reply);
  requireNoProblem(replyProblem(accepted));
  const omitted = listOmittedFiles(accepted);
  const complete = await inOrder(omitted, accepted, (sha) => readBlob(connection, sha));
  return readRemoteFile(complete);
}

async function readBlob(connection: Connection, sha: string): Promise<GithubReply> {
  const reply = await callGithub(connection.token, blobRequest(connection.repo, sha));
  requireNoProblem(replyProblem(reply));
  return reply;
}
