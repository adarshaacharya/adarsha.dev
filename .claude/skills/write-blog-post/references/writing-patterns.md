# Writing patterns from engineering blogs and coding creators

These come from reading how specific posts are built, in two batches.

Engineering blogs: Josh Comeau ("Why React Re-Renders"), Dan Abramov ("A Complete Guide to
useEffect"), Fly.io ("API Tokens: A Tedious Survey"), Tailscale ("How Tailscale works"),
Julia Evans, Stripe ("Designing robust and predictable APIs with idempotency"), and
Cloudflare's product tutorials.

Coding creators: Matt Pocock (Total TypeScript, AI Hero), Kent C. Dodds ("AHA
Programming", "Application State Management with React"), TkDodo ("Practical React
Query"), Lee Robinson, Simon Willison, and swyx ("Learn In Public").

They are tools, not a checklist. Use the ones the post needs.

## Contents

- Pick the post's shape
- Titles
- Opening
- The answer up top
- Voice
- Introducing terms
- Naming a principle
- Framing code
- Showing evidence
- Headings
- Comparing options
- Gotchas and warnings
- Objections
- Connecting sections
- Admitting limits
- Humor
- Ending
- Where these authors conflict with this blog
- What these authors don't do

## Pick the post's shape

Not every post is a long build. Decide which of these it is before outlining, because the
length, the opening, and the headings all follow from it.

| Shape | Model | Length | What defines it |
| --- | --- | --- | --- |
| Build tutorial | Cloudflare, Abramov | 2,000+ words | Reader ends with a working thing. Steps, then gotchas, then production notes |
| Short explainer or verdict | Matt Pocock | 600 to 1,000 words | One question, one answer. Answer first, then why, then the exception |
| Tips post | TkDodo | 1,500 to 2,000 words | Headings are imperative rules and read as a checklist on their own |
| Principle essay | Kent C. Dodds, swyx | around 1,000 words | Names an idea, sets it against its rival, handles the exceptions. May have no code |
| Field report | Simon Willison, Lee Robinson | 1,000 to 2,500 words | Tried something, shows exact inputs, outputs, numbers, and what failed |

A topic that fits "short explainer" shouldn't be stretched into a build tutorial. Pocock
keeps posts short by answering exactly one question and letting code carry the argument.

## Titles

Plain, short (two to nine words), and specific about what the reader gets. Forms that
work:

- A verdict or claim: "X vs Y: Which Should You Use?", or Simon Willison's full-sentence
  thesis titles where the title is the argument
- The exact error text: "Explained: Cannot redeclare block-scoped variable". People paste
  errors into search, so this title finds its reader
- A number and a noun: "9 Ways to Use Exclude", "5 Things I Learned From 5 Years At Vercel"
- A coined name for the idea: "AHA Programming", "Learn In Public"
- Adjective plus topic, which also sets up a series: "Practical React Query"
- Outcome plus tool, for build tutorials: "Building an SSO Server with Better Auth"

Avoid clever titles that hide the topic.

## Opening

The first paragraphs describe the reader's situation, not the topic. Cloudflare opens with
a second-person scene. Abramov opens with the reader having written some hooks and feeling
mostly fine about it. Stripe opens with a dropped Wi-Fi connection.

A reliable four-beat opening for a build tutorial:

1. The reader's situation, concretely, in two or three sentences
2. A short bullet list of the questions they're stuck on (three to five)
3. What they'll have by the end, stated specifically
4. Who it's for and what it leaves out, one sentence each

Get to the first heading or code block within roughly 150 to 250 words. Pocock gets to
code in about 50. Fly.io takes longer because it's an essay with a table of contents.

Scoping out is worth a sentence. TkDodo says outright that his post is not an introduction
to the library. "It doesn't cover X. That's a different plugin, and it shows up below only
so you can avoid it" saves the wrong reader ten minutes and tells the right reader they're
in the right place.

## The answer up top

When the post has a clear answer, give it before the explanation. Pocock opens with a
short "Quick explanation": the verdict in one sentence, then three to five plain bullets
of supporting facts, then the full version underneath. Lee Robinson leads with the result
as a number. Simon Willison puts the thesis in the first paragraph.

This suits explainers, verdicts, and field reports. A reader who only wanted the answer
has it in ten seconds, and the rest of the post becomes the reasoning for people who want
it. For a build tutorial, the equivalent is stating what will be running at the end.

## Voice

Pick one voice and hold it. For this blog that is the reader-facing tutorial voice:

- "you" for the reader's situation and for instructions
- "we" sparingly for walking through code together
- "I" only to flag an opinion, the way Pocock does ("I'd still default to X"). It tells the
  reader a judgment call is coming. It is never used to narrate the process of writing the
  post

Kent C. Dodds, TkDodo, Lee Robinson and Simon Willison all write heavily in first person,
and it works for them because their posts are built on long personal track records. The
author of this blog has asked for the tutorial voice instead, so borrow their structure
and leave their narration.

Contractions throughout. Paragraphs of one to five sentences. A one-line paragraph two or
three times in the whole post, for a turn or a correction ("They don't.").

Opinions are welcome and should be stated plainly with the reason attached, and the
reason should be a mechanism, not an authority. Pocock names the official docs' position,
concedes where it's right, then says he reaches a different conclusion and shows why.

## Introducing terms

Define a term the first time it appears, in the same or the next sentence. Stripe's shape
is the cleanest: the term, then "which means that" in plain words. Tailscale puts short
definitions and acronym expansions in parentheses.

Anchor new ideas to something the reader already uses. TkDodo explains a query key by
telling the reader to treat it like a `useEffect` dependency array. "When you click 'Sign
in with Google', Google is the IdP and the site is the relying party" does more than a
definition.

Link out for established terms instead of explaining them.

When the reader probably arrives with a wrong model, start there (Comeau labels them "Big
Misconception #1"; Abramov builds whole sections on unlearning). State the tempting model,
say it's wrong, then give the right one.

## Naming a principle

If the post argues for a way of doing something, give the idea a short name the reader
can repeat, and put it next to its rival. Kent C. Dodds coined AHA and set it between DRY
and WET. He names "colocation" and states the rule once in bold. TkDodo keeps one
dichotomy (server state versus client state) running through the whole post.

State the name and the rule once, clearly. Then say where it stops applying. Dodds writes
that he isn't suggesting anarchy; Pocock gives each exception its own short section with
working code. An exception shown concretely is more convincing than a hedge.

## Framing code

Before every block: one sentence that says what the block is, ending in a colon.

After every block: one to three sentences on what just happened or what to notice. A
block with nothing after it reads as a dump.

Keep blocks short, around 5 to 20 lines, and change one thing at a time where the material
allows. Cloudflare builds a command up one flag per block. Dodds climbs a ladder of
versions, each introduced by the question the last one raised. TkDodo re-lists the full
evolved version instead of showing a diff. For config files that have to be shown whole,
put the explanation of each non-obvious line in a comment inside the code.

Show the broken version first when the break is the lesson. Pocock shows the failing code
with the real error on the offending line, then the fix directly underneath using the same
names, so the difference is the only thing that changed. Mark the problem inside the code
with a comment, the way Abramov does ("// Wrong: name is missing in deps").

## Showing evidence

Simon Willison and Lee Robinson are trusted because the reader can check their work.

- Show the exact input (command, prompt, config) and then the exact output
- Give numbers and costs: time taken, sizes, counts, money. A speed claim without a cost
  is half a claim
- Say what was checked ("all four were verified against the database") separately from
  what is believed
- Keep the failed attempt in. A result captioned honestly as not great builds more trust
  than a polished one
- Link sources inline where the claim is made

When a fact in a published post changes, add a short dated "Update" note where it applies
instead of silently editing. TkDodo and Willison both do this, and it keeps old posts
honest as libraries move.

## Headings

Short, specific, sentence case. Mix the forms by what the section does:

- Imperatives for build steps: "Build the auth server", "Register the apps", "Run it"
- Rules for tips: "Keep server and client state separate", "Default to type, not
  interface". In a tips post the headings alone should read as the checklist
- Statements for concepts: "Every app still has its own users"
- A question when the section answers one: "Do you need this at all?"

Roughly one heading per 300 to 600 words. Short explainers need only three to five. Use H3
for sub-steps and for each gotcha. Parallel sections get parallel headings.

## Comparing options

When several things sound alike, give each the same small structure: what it is, what it's
for, why it is or isn't the one. Concede before criticising.

Dismiss trivial alternatives in one short paragraph so the body can stay on the
interesting one (Fly.io does this with passwords). If a cheaper approach makes the whole
post unnecessary for some readers, put it early and tell them they can stop.

## Gotchas and warnings

Each one follows the same shape: what looks like it should work, what happens instead
(with the real error text), the fix, and why the default is what it is.

Put the reason in the same breath as the warning. Tailscale: the rule, then "This is
important because". A warning without a consequence gets ignored.

Blunt imperatives are fine in small doses when tied to a concrete failure.

## Objections

Raise the reader's objection in their own words and answer it. Dodds writes the pushback
out ("Ok, but what about...") and then deals with it. This is the honest way to handle "it
depends": name the condition, say which way it tips, and move on. One or two per post.

## Connecting sections

Call back by name. "Go back to the diagram", "This is why the seed script set that flag",
"the same call you'd make for GitHub". It is the cheapest way to make a long tutorial feel
like one piece. Plant the detail early (one sentence after the diagram) and collect on it
later.

Open a section with the question the previous one raised when there is one.

## Admitting limits

State what isn't known or wasn't tested right next to the claim it limits, in plain
words. Julia Evans and Simon Willison do this constantly and it reads as trustworthy, not
weak. Scope the claim too: say who the advice is not for. Don't gather caveats into a
disclaimer section. The single footer line with versions and untested areas is the
exception, and it supplements the inline notes.

## Humor

A few lines at most, in the prose, never in definitions or code. One good dry line beats
a running bit. Fly.io's density of jokes is a personal style, not a pattern to copy.

## Ending

End on something the reader can do or the one thing to remember, then stop.

- Build tutorial: the production checklist, an honest sentence on whether to build this
  at all, and one concrete first step
- Short explainer: restate the verdict in one or two sentences (Pocock)
- Tips post: a short closing line and a pointer to the next post in the series (TkDodo)
- Principle essay: the rule once more as a maxim (Dodds)
- Field report: the open question or the thing that changed the author's mind (Willison)

## Where these authors conflict with this blog

Good writers break rules this blog keeps. When they disagree, the blog's rules win:

- Heavy first-person narration (Dodds, TkDodo, Robinson, Willison): use the tutorial voice
- Opening with a personal anecdote (Dodds, TkDodo): only when the author supplies a real
  one. Never invent a story, a past job, or a past mistake on the author's behalf
- Em dashes (Willison), emoji (Dodds), caps for emphasis: none of these
- Bold lead-in on every list item (Comeau) or a bold "Takeaway:" closing every section
  (Robinson): use prose, or plain bullets
- Course and newsletter pitches inside the post: not here

## What these authors don't do

- No "in this article we will" roadmap and no recap of every section at the end
- No code without interpretation
- No list of commandments without reasons
- No hype adjectives, and no claim of speed or scale without a number
- No hiding the failed attempt
