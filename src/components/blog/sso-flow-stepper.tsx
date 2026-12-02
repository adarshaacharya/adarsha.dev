"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * SsoFlowStepper — a click-through of one SSO login, one request at a time.
 *
 * Three lanes (your app, the browser, the auth server). Each step lights up the
 * two parties talking, shows the request on the wire, and says what changed.
 * Two scenarios: the first app, where a password is typed, and the second app,
 * where the auth server already has a session and skips the login page.
 *
 * It models the OAuth authorization code flow that Better Auth's oauthProvider
 * and genericOAuth run. Nothing here calls a real server.
 *
 * ```mdx
 * <SsoFlowStepper />
 * ```
 */

type Actor = "app" | "browser" | "idp";
type ScenarioId = "first" | "second";

type FlowStep = {
  from: Actor;
  to: Actor;
  title: string;
  request: string;
  detail: string;
  /** Sessions that exist once this step has finished. */
  sessions: { idp: boolean; app: boolean };
};

type Scenario = {
  label: string;
  appName: string;
  appPort: string;
  steps: FlowStep[];
};

/** Horizontal centre of each lane, as a percentage of the track width. */
const LANE_CENTER: Record<Actor, number> = { app: 16.667, browser: 50, idp: 83.333 };

const SCENARIOS: Record<ScenarioId, Scenario> = {
  first: {
    label: "First app",
    appName: "App One",
    appPort: ":3001",
    steps: [
      {
        from: "browser",
        to: "app",
        title: 'Click "Sign in"',
        request: 'POST /api/auth/sign-in/social  { provider: "acme" }',
        detail:
          "The app builds an authorization URL from the auth server's discovery document and hands it back. It keeps a state value and a PKCE verifier to check later.",
        sessions: { idp: false, app: false },
      },
      {
        from: "browser",
        to: "idp",
        title: "Browser goes to the auth server",
        request: "GET /api/auth/oauth2/authorize?client_id=…&redirect_uri=…&code_challenge=…",
        detail: "The auth server looks for its own session cookie. There isn't one yet.",
        sessions: { idp: false, app: false },
      },
      {
        from: "idp",
        to: "browser",
        title: "Auth server shows the login page",
        request: "302 → /sign-in?client_id=…&state=…&exp=…&sig=…",
        detail:
          "The whole authorization request rides along in the query string, signed so nobody can edit it on the way.",
        sessions: { idp: false, app: false },
      },
      {
        from: "browser",
        to: "idp",
        title: "The password is submitted",
        request: "POST /sign-in?client_id=…&state=…&exp=…&sig=…  email, password",
        detail:
          "The form posts back to the same signed URL. The auth server checks the password, sets its session cookie, and redirects onward. The flow ends at the app with a one-time code.",
        sessions: { idp: true, app: false },
      },
      {
        from: "browser",
        to: "app",
        title: "Back to the app with a code",
        request: "GET /api/auth/callback/acme?code=…&state=…",
        detail:
          "The code is useless on its own. It only works together with the client secret and the PKCE verifier the app kept in step 1.",
        sessions: { idp: true, app: false },
      },
      {
        from: "app",
        to: "idp",
        title: "App swaps the code for tokens",
        request: "POST /api/auth/oauth2/token  Authorization: Basic …",
        detail:
          "Server to server. This call never passes through the browser. The auth server returns an ID token that says who the user is.",
        sessions: { idp: true, app: false },
      },
      {
        from: "app",
        to: "browser",
        title: "App sets its own session",
        request: "302 → /  Set-Cookie: app-one.session_token=…",
        detail:
          "The app finds or creates its local user, sets its own session cookie, and the page renders signed in. One password typed.",
        sessions: { idp: true, app: true },
      },
    ],
  },
  second: {
    label: "Second app",
    appName: "App Two",
    appPort: ":3002",
    steps: [
      {
        from: "browser",
        to: "app",
        title: 'Click "Sign in" on the other app',
        request: 'POST /api/auth/sign-in/social  { provider: "acme" }',
        detail:
          "Same call as before. App Two has never seen this user and has no session for them.",
        sessions: { idp: true, app: false },
      },
      {
        from: "browser",
        to: "idp",
        title: "Browser goes to the auth server",
        request: "GET /api/auth/oauth2/authorize?client_id=…  Cookie: better-auth.session_token=…",
        detail:
          "This time the browser sends the auth server's session cookie along, because it was set during the first login.",
        sessions: { idp: true, app: false },
      },
      {
        from: "idp",
        to: "browser",
        title: "No login page",
        request: "302 → http://localhost:3002/api/auth/callback/acme?code=…&state=…",
        detail:
          "Session found, and the client has skip_consent, so there is nothing to ask. The auth server sends a code straight back.",
        sessions: { idp: true, app: false },
      },
      {
        from: "browser",
        to: "app",
        title: "Back to the app with a code",
        request: "GET /api/auth/callback/acme?code=…&state=…",
        detail: "Identical to the first login from here on.",
        sessions: { idp: true, app: false },
      },
      {
        from: "app",
        to: "idp",
        title: "App swaps the code for tokens",
        request: "POST /api/auth/oauth2/token  Authorization: Basic …",
        detail: "Server to server again, with App Two's own client ID and secret.",
        sessions: { idp: true, app: false },
      },
      {
        from: "app",
        to: "browser",
        title: "App sets its own session",
        request: "302 → /  Set-Cookie: app-two.session_token=…",
        detail:
          "Signed in to App Two. The password count for this app is zero, and the user never saw a form.",
        sessions: { idp: true, app: true },
      },
    ],
  },
};

function Lane({
  name,
  caption,
  role,
}: {
  name: string;
  caption: string;
  role: "sender" | "receiver" | "idle";
}) {
  return (
    <div
      className={cn(
        "rounded-md border bg-background/70 px-2 py-2 text-center transition-colors duration-300 motion-reduce:transition-none",
        role === "idle" ? "border-border/70" : "border-primary/60",
      )}
    >
      <p
        className={cn(
          "m-0 text-xs font-medium sm:text-sm",
          role === "idle" ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {name}
      </p>
      <p className="m-0 truncate font-mono text-[10px] text-muted-foreground sm:text-[11px]">
        {caption}
      </p>
    </div>
  );
}

function SessionChip({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] transition-colors duration-300 motion-reduce:transition-none",
        active
          ? "border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
          : "border-border/70 text-muted-foreground",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          active ? "bg-emerald-500" : "bg-muted-foreground/30",
        )}
      />
      {label}: {active ? "session" : "none"}
    </span>
  );
}

export function SsoFlowStepper() {
  const [scenarioId, setScenarioId] = React.useState<ScenarioId>("first");
  const [index, setIndex] = React.useState(0);

  const scenario = SCENARIOS[scenarioId];
  const step = scenario.steps[index];
  const isLast = index === scenario.steps.length - 1;

  const start = LANE_CENTER[step.from];
  const end = LANE_CENTER[step.to];
  const pointsRight = end > start;
  const serverToServer = step.from !== "browser" && step.to !== "browser";

  const roleOf = (actor: Actor) =>
    actor === step.from ? "sender" : actor === step.to ? "receiver" : "idle";

  const selectScenario = (id: ScenarioId) => {
    setScenarioId(id);
    setIndex(0);
  };

  return (
    <div className="not-prose blog-editorial-surface my-8 w-full p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-sm font-medium text-foreground">One login, request by request</p>
        <div className="flex gap-1 rounded-md border border-border/70 bg-background/70 p-0.5">
          {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={scenarioId === id}
              onClick={() => selectScenario(id)}
              className={cn(
                "rounded px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring",
                scenarioId === id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {SCENARIOS[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Lane name={scenario.appName} caption={`Next.js ${scenario.appPort}`} role={roleOf("app")} />
        <Lane name="Browser" caption="the user" role={roleOf("browser")} />
        <Lane name="Auth server" caption="Hono :3000" role={roleOf("idp")} />
      </div>

      <div className="relative mt-1 h-8" aria-hidden="true">
        <div
          className={cn(
            "absolute top-1/2 h-0 -translate-y-1/2 border-t-2 border-primary/70 transition-[left,width] duration-300 motion-reduce:transition-none",
            serverToServer && "border-dashed",
          )}
          style={{ left: `${Math.min(start, end)}%`, width: `${Math.abs(end - start)}%` }}
        />
        <div
          className="absolute top-1/2 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[left] duration-300 motion-reduce:transition-none"
          style={{ left: `${end}%` }}
        >
          {pointsRight ? <ArrowRight className="size-3" /> : <ArrowLeft className="size-3" />}
        </div>
      </div>

      <div aria-live="polite" className="rounded-md border border-border/70 bg-background/70 p-3">
        <p className="m-0 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Step {index + 1} of {scenario.steps.length}
          {serverToServer ? " · server to server" : ""}
        </p>
        <p className="m-0 mt-1 text-sm font-medium text-foreground">{step.title}</p>
        <p className="m-0 mt-2 overflow-x-auto rounded bg-muted/60 px-2 py-1.5 font-mono text-[11px] leading-relaxed whitespace-nowrap text-foreground sm:text-xs">
          {step.request}
        </p>
        <p className="m-0 mt-2 text-sm leading-relaxed text-muted-foreground">{step.detail}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <SessionChip label="Auth server" active={step.sessions.idp} />
          <SessionChip label={scenario.appName} active={step.sessions.app} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          disabled={index === 0}
          onClick={() => setIndex((current) => Math.max(0, current - 1))}
        >
          <ArrowLeft aria-hidden="true" />
          Back
        </Button>

        <div className="flex items-center gap-1.5">
          {scenario.steps.map((item, stepIndex) => (
            <button
              key={item.title}
              type="button"
              aria-label={`Go to step ${stepIndex + 1}: ${item.title}`}
              aria-current={stepIndex === index ? "step" : undefined}
              onClick={() => setIndex(stepIndex)}
              className={cn(
                "size-2 rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                stepIndex === index
                  ? "bg-primary"
                  : stepIndex < index
                    ? "bg-primary/40"
                    : "bg-muted-foreground/30",
              )}
            />
          ))}
        </div>

        {isLast ? (
          scenarioId === "first" ? (
            <Button size="sm" onClick={() => selectScenario("second")}>
              Now the second app
              <ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => selectScenario("first")}>
              <RotateCcw aria-hidden="true" />
              Start over
            </Button>
          )
        ) : (
          <Button size="sm" onClick={() => setIndex((current) => current + 1)}>
            Next
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
