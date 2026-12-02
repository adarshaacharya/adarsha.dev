"use client";

import * as React from "react";
import { KeyRound, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * SsoSessionSimulator — a clickable model of the three sessions in an SSO setup.
 *
 * One auth server and two apps each hold their own session. The reader signs in
 * and out of each app and watches which sessions exist afterwards, plus how many
 * times a password had to be typed. The transitions mirror what Better Auth's
 * oauthProvider + genericOAuth do; nothing here talks to a real server.
 *
 * ```mdx
 * <SsoSessionSimulator />
 * ```
 */

type AppId = "one" | "two";
type NodeId = AppId | "idp";

type State = {
  idp: boolean;
  one: boolean;
  two: boolean;
  passwords: number;
};

type LogEntry = {
  id: number;
  title: string;
  detail: string;
  changed: NodeId[];
};

const INITIAL_STATE: State = { idp: false, one: false, two: false, passwords: 0 };

const INITIAL_LOG: LogEntry = {
  id: 0,
  title: "Nobody is signed in",
  detail: "Start by signing in to either app.",
  changed: [],
};

const APP_NAME: Record<AppId, string> = { one: "App One", two: "App Two" };

function otherApp(app: AppId): AppId {
  return app === "one" ? "two" : "one";
}

function signIn(state: State, app: AppId): { next: State; entry: Omit<LogEntry, "id"> } {
  const name = APP_NAME[app];

  if (state.idp) {
    return {
      next: { ...state, [app]: true },
      entry: {
        title: `${name}: signed in, no login form`,
        detail: `${name} redirects to the auth server. The auth server's session cookie is already in the browser, so it skips the login page and sends a code straight back. ${name} swaps the code for tokens and sets its own session.`,
        changed: [app],
      },
    };
  }

  return {
    next: { ...state, idp: true, [app]: true, passwords: state.passwords + 1 },
    entry: {
      title: `${name}: signed in, password typed`,
      detail: `${name} redirects to the auth server. There is no session there, so it shows the login page. After the password check the auth server sets its session and sends a code back, and ${name} sets its own session.`,
      changed: ["idp", app],
    },
  };
}

function signOutAppOnly(state: State, app: AppId): { next: State; entry: Omit<LogEntry, "id"> } {
  const name = APP_NAME[app];

  return {
    next: { ...state, [app]: false },
    entry: {
      title: `${name}: signed out of the app only`,
      detail: state.idp
        ? `${name} clears its own session and stops there. The auth server is still signed in, so the next "Sign in" goes straight through without a password.`
        : `${name} clears its own session. The auth server has no session either, so the next "Sign in" asks for the password.`,
      changed: [app],
    },
  };
}

function signOutEverywhere(state: State, app: AppId): { next: State; entry: Omit<LogEntry, "id"> } {
  const name = APP_NAME[app];
  const other = otherApp(app);

  return {
    next: { ...state, [app]: false, idp: false },
    entry: {
      title: `${name}: signed out through end-session`,
      detail: state[other]
        ? `${name} clears its session, then sends the browser to /oauth2/end-session and the auth server ends its session too. ${APP_NAME[other]} is never told, so it stays signed in until its own session expires.`
        : `${name} clears its session, then sends the browser to /oauth2/end-session and the auth server ends its session too. The next "Sign in" anywhere asks for the password.`,
      changed: state.idp ? [app, "idp"] : [app],
    },
  };
}

function StatusDot({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-2 shrink-0 rounded-full transition-colors duration-300",
        active ? "bg-emerald-500" : "bg-muted-foreground/30",
      )}
    />
  );
}

function SessionCard({
  name,
  port,
  active,
  highlighted,
  children,
}: {
  name: string;
  port: string;
  active: boolean;
  highlighted: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-md border bg-background/70 p-3 transition-[border-color,box-shadow] duration-300",
        active ? "border-emerald-500/40" : "border-border/70",
        highlighted && "ring-2 ring-primary/40",
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-foreground">{name}</span>
        <span className="font-mono text-[11px] text-muted-foreground">{port}</span>
      </div>
      <div className="flex items-center gap-2">
        <StatusDot active={active} />
        <span
          className={cn(
            "text-xs",
            active ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground",
          )}
        >
          {active ? "Session active" : "No session"}
        </span>
      </div>
      {children}
    </div>
  );
}

export function SsoSessionSimulator() {
  const [state, setState] = React.useState<State>(INITIAL_STATE);
  const [entry, setEntry] = React.useState<LogEntry>(INITIAL_LOG);
  const [highlighted, setHighlighted] = React.useState<NodeId[]>([]);

  React.useEffect(() => {
    if (highlighted.length === 0) return;
    const id = window.setTimeout(() => setHighlighted([]), 900);
    return () => window.clearTimeout(id);
  }, [highlighted]);

  const run = (action: (s: State, app: AppId) => { next: State; entry: Omit<LogEntry, "id"> }, app: AppId) => {
    const result = action(state, app);
    setState(result.next);
    setEntry((previous) => ({ ...result.entry, id: previous.id + 1 }));
    setHighlighted(result.entry.changed);
  };

  const reset = () => {
    setState(INITIAL_STATE);
    setEntry(INITIAL_LOG);
    setHighlighted([]);
  };

  const appCard = (app: AppId, port: string) => (
    <SessionCard
      name={APP_NAME[app]}
      port={port}
      active={state[app]}
      highlighted={highlighted.includes(app)}
    >
      <div className="mt-auto flex flex-col gap-2">
        {state[app] ? (
          <>
            <Button variant="outline" size="sm" onClick={() => run(signOutAppOnly, app)}>
              Sign out (app only)
            </Button>
            <Button variant="outline" size="sm" onClick={() => run(signOutEverywhere, app)}>
              Sign out + end-session
            </Button>
          </>
        ) : (
          <Button size="sm" onClick={() => run(signIn, app)}>
            Sign in with Acme
          </Button>
        )}
      </div>
    </SessionCard>
  );

  return (
    <div className="not-prose blog-editorial-surface my-8 w-full p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="m-0 text-sm font-medium text-foreground">Three sessions, one password</p>
          <p className="m-0 text-xs text-muted-foreground">
            Sign in to both apps, then sign out of one both ways.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <KeyRound className="size-3.5" aria-hidden="true" />
            Passwords typed:
            <span className="font-medium tabular-nums text-foreground">{state.passwords}</span>
          </span>
          <Button variant="ghost" size="xs" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {appCard("one", ":3001")}
        <SessionCard
          name="Auth server"
          port=":3000"
          active={state.idp}
          highlighted={highlighted.includes("idp")}
        >
          <p className="m-0 mt-auto text-xs leading-relaxed text-muted-foreground">
            Owns the users and the login page. Its session is what lets the next app skip the
            form.
          </p>
        </SessionCard>
        {appCard("two", ":3002")}
      </div>

      <div
        aria-live="polite"
        className="mt-4 rounded-md border border-border/70 bg-background/70 p-3"
      >
        <p className="m-0 text-sm font-medium text-foreground">{entry.title}</p>
        <p className="m-0 mt-1 text-sm leading-relaxed text-muted-foreground">{entry.detail}</p>
      </div>
    </div>
  );
}
