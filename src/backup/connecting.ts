import { connectedState, disconnectedState } from "./backupState";
import type { Backup } from "./backupStore";
import { cleanConnection, type Connection, connectionProblem } from "./connection";
import { forgetConnection, rememberConnection } from "./connectionMemory";
import { guard } from "./flow";
import { callGithub } from "./github";
import { emptyRepoProblem, privacyProblem, replyProblem, repoNameOf } from "./githubReplies";
import { repoRequest, writeTestRequest } from "./githubRequests";
import { problemOf, requireNoProblem } from "./problems";
import { saveInApp } from "./saving";
import { syncWithGithub } from "./syncing";

/** Merkt sich den Zugang erst, wenn das Repo privat ist und der Token schreiben darf. */
export async function connect(backup: Backup, input: Connection): Promise<void> {
  backup.update({ isConnecting: true, connectProblem: "none" });
  await guard(
    () => connectAndSync(backup, input),
    (failure) => backup.update({ connectProblem: problemOf(failure) }),
  );
  backup.update({ isConnecting: false });
}

export async function disconnect(backup: Backup): Promise<void> {
  await guard(
    () => dropConnection(backup),
    () => backup.update({ problem: "failed" }),
  );
}

async function connectAndSync(backup: Backup, input: Connection): Promise<void> {
  const wanted = cleanConnection(input);
  requireNoProblem(connectionProblem(wanted));
  const repo = await checkRepo(wanted);
  const connection = { repo, token: wanted.token };
  await rememberConnection(connection);
  backup.update(connectedState(backup.current(), connection));
  await saveInApp(backup);
  await syncWithGithub(backup);
}

/** Gibt den Namen so zurück, wie GitHub ihn schreibt. */
async function checkRepo(connection: Connection): Promise<string> {
  const reply = await callGithub(connection.token, repoRequest(connection.repo));
  requireNoProblem(replyProblem(reply));
  requireNoProblem(privacyProblem(reply));
  const written = await callGithub(connection.token, writeTestRequest(connection.repo));
  requireNoProblem(emptyRepoProblem(written));
  requireNoProblem(replyProblem(written));
  return repoNameOf(reply);
}

async function dropConnection(backup: Backup): Promise<void> {
  await forgetConnection();
  backup.update(disconnectedState());
}
