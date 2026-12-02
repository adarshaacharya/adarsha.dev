---
name: write-blog-post
description: |
  Write or rework a technical blog post for adarsha.dev (MDX in src/content). Covers the
  whole job: naming the concept, sourcing from primary docs, building a small real demo
  to verify every code sample, choosing the post's shape and title, writing in tutorial
  voice, applying the patterns top engineering blogs and coding creators use, picking MDX
  components, optionally building one interactive component, and previewing the post. Use this whenever the user wants a new post, a
  tutorial, an explainer, a "proper blog post" on some topic, or asks to rewrite,
  restructure, or improve an existing post in this repo, even if they describe the topic
  loosely or by voice and never say the word "skill".
---

# Write a blog post for adarsha.dev

The posts on this blog are technical tutorials and explainers. What makes them worth
reading is that the code was actually run and the errors in them are real. Everything
below serves that.

## The shape of the work

1. Pin down the topic and its real name
2. Read how recent posts are written
3. Source from primary docs
4. Build a demo and run it
5. Write the post
6. Pick components, and consider one interactive piece
7. Edit pass
8. Preview it
9. Report honestly

Do these in order. Writing before the demo runs produces confident code that doesn't work.

## 1. Pin down the topic and its real name

Requests often arrive dictated and loose ("one server so multiple websites can log in, what
is that called?"). Work out the proper term first and say it back in one line, because the
reader will be searching with the same wrong words. A short "What this is called" section
near the top of the post is usually worth having for the same reason.

If the request could mean two quite different posts, ask. Otherwise start.

## 2. Read how recent posts are written

Read one or two recent files in `src/content/` before writing. Take the frontmatter and
conventions from them, not from memory:

```yaml
---
title: "Title Case Title, Specific and Plain"
summary: "Two or three sentences. What the reader gets."
publishedAt: 2026-12-02
draft: true
---
```

New posts start as `draft: true`. Drafts show in dev and are filtered out in production.
Section headings are sentence case.

## 3. Source from primary docs

Fetch the library's own docs and release notes. Most doc sites serve a clean `.md` version
of each page, which is easier to read than the HTML.

Check three things, because tutorials on fast-moving libraries go stale within months:

- Which version is current, and what the last major release removed or renamed
- Whether the plugin or API everyone blogs about still exists
- Whether several similarly named things do different jobs (say which one is wrong and why)

When the docs and the installed package disagree, the package wins. Read the types and
source in `node_modules`. That is often where the fix for an undocumented error lives.

## 4. Build a demo and run it

Build the smallest thing that exercises every code sample in the post, in the scratchpad
directory, not in this repo. Then actually use it: start it, click through it in the
browser, read the logs.

Keep a running list while doing this:

- Exact package versions installed
- Every error hit, verbatim, and the one-line fix
- Anything surprising in the data (a table you didn't expect, a default that disagrees
  with another default)

The errors are the best content in the post. A section like "Four things that will trip
you up" with the real error text is what readers search for and what other tutorials
don't have.

Stay precise about what was observed and what was only reasoned about. If a failure was
avoided in advance instead of hit, the post can still explain it, but it shouldn't
describe watching it fail. If something couldn't be tested (needs public HTTPS, needs a
paid account), say so next to the claim.

Keep the demo small. Don't add a framework or a second app to it without asking the
author first. If the post ends up showing code in a different shape than the demo ran
(a React form where the demo used plain HTML, a Next.js layout where the demo used Hono),
change the demo to match and run it again. That is usually quicker than it looks, and it
is the only way the footer can say the code ran as shown. Name anything left unrun.
Moving code between project types changes behaviour: a seed script with top-level `await`
ran fine in an ESM project and died with `ERR_REQUIRE_ASYNC_MODULE` in a Next.js one.

The dev server for this site uses port 3000. Stop demo servers before previewing the post.

## 5. Write the post

### Voice

Write a tutorial, not a diary. Address the reader as "you" and use "we" lightly for
walkthroughs. The author has asked for this directly: a post that narrates "I did this,
then I tried that" reads like a lab notebook, and the reader came to learn how to do the
thing.

"I" has one job left: flagging an opinion ("I'd still default to X"). It tells the reader
a judgment call is coming. It never narrates how the post got written.

Don't invent personal history for the author. Several well-known writers open with an
anecdote from a past job. That only goes in if the author supplied it.

The experience still goes in. It just changes person:

| Diary | Tutorial |
| --- | --- |
| "My first seed run died with a 401." | "Without a session it returns `401 UNAUTHORIZED`." |
| "I expected the apps to have no users table." | "It's easy to assume the apps end up with no users table. They don't." |
| "I haven't tested back-channel logout." | "It needs a public HTTPS URL, so it can't be tried on a localhost setup like this one." |

### Shape and title

Decide what kind of post this is before outlining. A topic that is really one question
with one answer should be a 600 to 1,000 word explainer with the answer at the top, not a
long build. `references/writing-patterns.md` has the five shapes (build tutorial, short
explainer or verdict, tips post, principle essay, field report) and who to model each on.

Give it a plain title that says what the reader gets: a verdict, the exact error text
people will paste into search, a number and a noun, a coined name, or outcome plus tool.

### Structure

Read `references/writing-patterns.md` before drafting. It holds the patterns taken from
well-regarded engineering blogs and coding creators (titles, opening moves, how code and
evidence are framed, how gotchas are presented, how posts end), when each one fits, and
where those writers conflict with this blog's own rules.

The short version:

- Open with the reader's situation, then the questions they're stuck on, then what they'll
  have at the end, then what the post doesn't cover. First heading within about 250 words.
- When the post has a clear answer, put it at the top in a sentence and a few bullets,
  then explain.
- Show the broken version and its real error first when the break is the lesson, then the
  fix with the same names.
- Show exact inputs and outputs, and give numbers.
- If there's a cheaper alternative that makes the whole post unnecessary for some readers,
  give it its own short section early and let those readers leave.
- Name the wrong mental model and correct it.
- Every code block gets a lead-in sentence ending in a colon and a sentence after it
  saying what just happened.
- Gotchas get parallel headings and the same shape each time: what looks like it should
  work, what happens, the fix.
- End with a checklist or one concrete next step. No recap.

### Code the reader can build along with

A tutorial with more than one moving part gets confusing fast if every block looks the
same. The author's test is whether a reader can tell "this is our server code" from "this
is our app code" at a glance and feel they are building something.

- Split the build by what the reader is building, not by concept. One H2 per project
  ("Part 1: Build the auth server", "Part 2: Wire up an app"), H3s for the files inside
  it, and a sentence at each switch saying which folder they are in now.
- Show a file tree of every project before the first code block.
- Start every block with a comment holding the full path including the project folder
  (`// auth-server/src/lib/auth.ts`), so a block read out of context still says where it
  goes.
- Write UI as React components in TSX: the login form, the sign-in button, the page that
  reads the session. Never ship HTML template strings with inline `<script>` tags or a
  page built from raw `fetch` calls, even when the demo was built that way. Readers know
  what a component is and have to decode the rest.
- Give each project the stack that fits what it is, and confirm that with the author before
  writing the build sections. For the SSO post the author wanted the auth server as a Hono
  app (a pure backend) and the apps as Next.js apps. An earlier draft made everything
  Next.js and had to be rewritten. Name the stack next to each project in the file tree.
- A backend-only project can still show its pages as components. Hono's JSX renders a
  `.tsx` page on the server, and a plain `<form method="post">` handled by a server route
  needs no client JavaScript.

### Honesty footer

Close with one italic line stating versions and environment, and what was not tested:

```mdx
*The code in this post was run with <pkg> <version>, ... on <OS>, on localhost over plain
HTTP. <Thing>, <thing>, and a real deployment were not tested.*
```

Then a `## Sources` list linking the primary docs used.

## 6. Components

Read `references/components.md` for what exists and when to reach for each. The registry
is `src/components/mdx.tsx`, and each component file has a usage example in its doc
comment.

Use components where they carry information better than a paragraph: a file tree for
project layout, a terminal block for commands and real error output, a callout for the one
warning the reader must not miss. Don't decorate.

Mermaid sequence diagrams only work for short flows. Past about four participants or eight
arrows the labels shrink and overlap at blog width, and the author found one unreadable.
For a longer request flow, build a click-through stepper instead (see `SsoFlowStepper`):
one request per step, the two parties highlighted, the request line in monospace, and a
sentence on what changed. Name the actors after what the reader is building ("Your app",
"Auth server") and refer back to step numbers from the prose.

### One interactive component, when it earns it

The author welcomes custom interactive components. Build one when the post's central idea
has state the reader can poke: several things that change together, where watching them
change teaches more than reading about it. The SSO post has two models:
`SsoSessionSimulator` (three session cards, buttons to sign in and out, a counter, and a
sentence explaining each transition) and `SsoFlowStepper` (a request-by-request
walkthrough with two scenarios).

If the idea is static, skip it. A diagram is enough.

When building one:

- Put it in `src/components/blog/`, client component, self-contained. No network calls and
  no new dependencies. It models the behaviour; it doesn't run the real thing.
- Its behaviour has to match what the demo actually did. It's a claim like any other.
- Match the existing look: `not-prose blog-editorial-surface my-8 w-full p-4 sm:p-5` on
  the wrapper, `Button` from `@/components/ui/button`, muted text utilities, an
  `aria-live="polite"` region for the explanation.
- Add a doc comment with an `mdx` usage example, register it in `src/components/mdx.tsx`,
  then run `npx tsc --noEmit` and `npx eslint` on the touched files.
- Introduce it in the post with one line telling the reader what to try.

## 7. Edit pass

Run the project's `humanizer` skill on the finished draft, or apply its rules directly if
it isn't available. The ones that matter most here:

- No em or en dashes anywhere
- No bulleted lists where every item starts with a bold label and a colon. Use prose, or
  plain bullets for genuinely parallel items
- No stacked short punchlines, no "not X, but Y" reveals, no forced groups of three
- No "Here's what you need to know" style announcements
- No vague upbeat ending

One conflict to know about: several good blogs do use bold lead-ins in lists. On this blog
the humanizer rule wins.

Then check the draft against its own facts. Counts in the prose ("four things", "about 200
lines") drift when sections change. Recount.

## 8. Preview it

Two things about this repo will make a correct post look broken:

- `next dev` does not regenerate content. Run `pnpm build:content` after every edit to an
  MDX file. A new post 404s until this runs.
- The post page is wrapped in `"use cache"` with `cacheLife("max")`. After rebuilding
  content, hard-reload the page (Cmd+Shift+R). A normal reload serves the old render.

Start the site with the preview tool using the `next-dev` entry in `.claude/launch.json`,
open `/blog/<slug>`, and confirm:

- The H2 list matches the file (proves the render is fresh)
- Diagrams rendered, with no Mermaid syntax error
- Any interactive component responds to clicks and its state is right
- No console errors from the post's own components. The dev overlay may already show a
  Suspense warning for `/blog/[slug]`; that predates any single post.

## 9. Report honestly

Tell the author:

- Where the file is, and that it's a draft and uncommitted
- What was run and verified, what was read but not run, and what was skipped
- Where the demo code lives, since the scratchpad is temporary
- Anything in the post they should read before publishing (example names, opinions stated
  in their voice)

Don't commit or flip `draft` unless asked.
