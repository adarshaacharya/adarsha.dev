# MDX components on adarsha.dev

The source of truth is `src/components/mdx.tsx` (the registry) and the doc comment at the
top of each file in `src/components/blog/`, which holds a usage example. Components come
and go, so check the registry before using one from this list.

Code fences use plain language tags (`ts`, `tsx`, `bash`, `json`, `text`). Put the file
path in a comment on the first line of the block.

## Used in most tutorials

**`BlogDiagram`** takes Mermaid source as a template string child. Flowcharts and sequence
diagrams both render. Keep sequence diagrams to about four participants and eight arrows.
Longer flows turn cramped at blog width, and a stepper component reads better.

```mdx
<BlogDiagram title="Logging in to two apps with one password">
{`
sequenceDiagram
  participant B as Browser
  participant A as App
  B->>A: Click "Sign in"
  A-->>B: Redirect
  Note over B,A: Later
`}
</BlogDiagram>
```

**`Terminal`** with `Command` and `Output` children. Use it for commands and for real
error output. `title` is the tab label.

```mdx
<Terminal title="idp/">
  <Command>npx auth@latest migrate -y</Command>
  <Output>migration was completed successfully!</Output>
</Terminal>
```

**`FileTree`** takes a `source` string. Two-space indentation, folders end in `/`, and
`→` adds a note to a line.

```mdx
<FileTree source={`demo/
  idp/                 → the auth server
    src/
      auth.ts          → config
`} />
```

**`Callout`** has `variant` (`default`, `tip`, `warning`, `destructive`) and an optional
`title`. Keep to one or two per post, for the thing the reader must not miss.

```mdx
<Callout variant="warning" title="Skip any tutorial that uses oidcProvider">
  ...
</Callout>
```

**`Takeaways`** with `Takeaway title="..."` children. Good for a small set of parallel
cases or decisions, each with a sentence or two.

**`Steps`** with `Step title="..."` children, for numbered procedures where the order is
the point.

## For comparisons and data

- `MappingTable` / `MappingRow`: this-maps-to-that tables between two libraries
- `ScopeTable`: a yes/no matrix (which layer lives where)
- `DecisionSplit` / `DecisionOption`: two options side by side with a rule for each
- `BeforeAfter`, `CodeCompare`: two versions of the same code
- `BlogChart`: bar and line charts from inline data
- `ApiResponse`: a request line with a JSON body

## For flows between actors

- `Loop` / `LoopStep`: a repeating cycle between named actors
- `Workflow` / `WorkflowStep` / `WorkflowCompare`: a linear handoff, or two of them compared

## Other

- `CollapsibleSection`: long reference material that most readers skip
- `TweetEmbed`: embed by id
- `Image`: Next image with rounded corners; files live under `public/_static/blogs/<slug>/`

## Post-specific interactive components

These were built for one post each and are the reference for building another:

- `SsoSessionSimulator` (`sso-session-simulator.tsx`): three session cards the reader signs
  in and out of, with a password counter and an explanation line. Pure local state.
- `SsoFlowStepper` (`sso-flow-stepper.tsx`): a request-by-request walkthrough of a login.
  Three lanes (app, browser, auth server), an arrow that moves between sender and receiver,
  a step card with the request line, and a toggle between two scenarios. Copy its
  structure for any multi-party request flow that would be too long for Mermaid.
- `ReRenderScope` (`rerender-scope.tsx`): two small forms that flash on re-render.

Shared conventions they follow: `"use client"`, a doc comment explaining what the
component models and that it doesn't call anything real, the `not-prose` wrapper so
typography styles don't leak in, `blog-editorial-surface` for the bordered muted panel,
`cn` from `@/lib/utils`, and icons from `lucide-react`.
