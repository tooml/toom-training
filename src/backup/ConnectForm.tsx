import type { Connection } from "./connection";
import { readConnectForm } from "./connectFormInput";
import { NoticeLine } from "./NoticeLine";

type ConnectFormProps = {
  readonly repo: string;
  readonly label: string;
  readonly problem: string;
  readonly isBusy: boolean;
  readonly onRepoChange: (repo: string) => void;
  readonly onConnect: (input: Connection) => void;
};

/** Die Felder haben absichtlich keinen Namen. So kann der Token nie in einer Adresse landen. */
export function ConnectForm(props: ConnectFormProps) {
  return (
    <form class="connect-form" onSubmit={(event) => props.onConnect(readConnectForm(event))}>
      <label class="backup-strong" for="backup-repo">
        Repo
      </label>
      <input
        id="backup-repo"
        type="text"
        value={props.repo}
        onInput={(event) => props.onRepoChange(event.currentTarget.value)}
        placeholder="konto/name"
        autocomplete="username"
        autocapitalize="none"
        spellcheck={false}
      />
      <label class="backup-strong" for="backup-token">
        Token
      </label>
      <input id="backup-token" type="password" autocomplete="current-password" />
      <button type="submit" class="action-button" data-kind="main" disabled={props.isBusy}>
        {props.label}
      </button>
      <NoticeLine text={props.problem} detail="" />
    </form>
  );
}
