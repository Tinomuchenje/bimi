# bimi

**Verifiable architecture for autonomous engineering.**

A web framework built on one bet: architecture should be reconstructible without reading implementation.

---

## The thesis

For sixty years, software engineering has assumed that understanding a system's behavior requires reading its code. That assumption was reasonable when humans were the only authors and readers. It is no longer reasonable.

When agents author code, reading it costs tokens, latency, and hallucination risk on every iteration. When non-engineer humans direct the work, reading the implementation is not a meaningful option. When a different agent picks up the project six months later, the original conversation is gone.

bimi makes architecture a first-class declarative artifact, not a derived property of the source code:

- **Specs** in plain English say what the system does
- **Contracts** in typed declarations say how each piece behaves
- **The graph** (`bimi graph`) lets you query the system's architecture, side effects, auth boundaries, and data flow without reading a single line of implementation
- **The verification loop** (`bimi check`) confirms the code matches what was declared

The implementation becomes a private conversation between agents. Humans architect through specs, verify through `bimi check`, and debug through the graph.

## Who this is for

If you have ever:

- Had an idea for an app and gotten stuck because you are not an engineer
- Used Claude or Cursor to build something and watched it break in confusing ways
- Paid for tokens and felt most of them went to the model reading boilerplate
- Watched your vibe-coded project become unmaintainable after the third feature

bimi is built for you.

If you are an engineer who enjoys hand-crafting React components, bimi will look ugly to you. That is intentional. The framework is not optimized for human-authored code.

## How a feature ships in bimi

You write a spec in Markdown:

```markdown
---
domain: users
acceptance:
  - id: signup
    description: User can sign up with email and name
  - id: welcome-email
    description: Welcome email fires within 30 seconds
---

# Users

Users sign up with email and name. Emails are unique.
Names are 1-100 characters.
```

Your agent reads the spec and writes the code. Every file the agent creates has a contract next to it that declares, machine-readably, what the code does:

```typescript
// What the signup endpoint promises
export const contract = {
  method: 'POST',
  path: '/api/users',
  input: { email: 'string', name: 'string' },
  output: { id: 'string', createdAt: 'string' },
  sideEffects: ['db:write:users', 'job:send_welcome_email'],
} as const;
```

If the code does anything the contract doesn't declare (writes to a different table, sends an unexpected email, leaks data), `bimi check` catches it before the change is committed.

When something breaks in production at 2am, you don't open 15 files. You query the graph:

```bash
$ bimi graph side-effects --filter 'db:write:users'
# Returns every code unit that writes to the users table, with declared side effects
```

The graph is the architecture. The files are an artifact of how the graph was implemented.

## The design rules

These are the principles bimi will not compromise on:

- **Contracts before code.** Every piece of behavior is declared in a machine-readable contract before the implementation exists.
- **Side effects are declared, audited, and graphed.** Nothing writes, sends, or mutates without saying so.
- **One concept per file.** Every file has one mechanical role. The graph view is what makes this safe at scale.
- **Specs are the human interface.** You write Markdown. The agent reads Markdown. The code is between agents.
- **Explicit over implicit.** No magic auto-imports. No "use client" sprinkled to mark interactivity. No hidden global middleware.
- **TypeScript only.** No new languages, no new file extensions. We learned from Wasp's $5M mistake of inventing a custom DSL.
- **Sub-15-second verification.** `bimi check` runs every check in under 15 seconds. Verification throughput is the bottleneck of agentic engineering. Generation is cheap. Verification is scarce.
- **Humans architect, agents implement, humans debug through the graph.** The framework formalizes all three.

## Why not just add this to Next.js?

Because Next.js, Express, and Rails are built on five assumptions that are structurally incompatible with this approach:

- They assume implementation-first architecture; bimi requires contract-first
- They assume implicit conventions; bimi requires explicit declarations
- They assume human-local reasoning; bimi requires graph reasoning
- They assume runtime dynamism; bimi requires static architecture
- They assume framework magic; bimi requires verifiable explicitness

Retrofitting bimi onto Next.js would mean disabling most of Next.js. Full reasoning in [CASE.md, section 11](./CASE.md#11-why-existing-frameworks-cannot-retrofit-this).

## Two layers, one repo

bimi ships as two things:

1. **A portable behavioral architecture standard.** Contract format, spec format, side-effect vocabulary, graph representation, verification protocol. Runtime-agnostic.
2. **An opinionated reference runtime.** Bun + TypeScript + SQLite full-stack framework that implements the standard end-to-end. Proves the standard works.

This is how React + CRA, Rails + ActiveRecord, Terraform + AWS, and Supabase + Postgres bootstrapped. The opinionated implementation makes the standard real. The standard travels further than the implementation eventually does.

## Status

**Pre-alpha. Nothing to install yet.** This repo exists so we can validate the thesis publicly before building.

If the thesis resonates: open an issue, star the repo, follow along. The full design is in [CASE.md](./CASE.md). Week 2-8 will produce a working v0.1.

If it doesn't resonate: tell us why. The whole point of going public on day one is to hear that before sinking eight weeks into it.

## Roadmap (high level)

- **v0.1** (8 weeks): Bun + TypeScript + SQLite, route contracts, page contracts, `bimi check`, `bimi graph`, MCP server, two reference apps, public benchmark vs Next.js.
- **v0.2** (weeks 9-16): Postgres, component contracts, auth, single-binary deployment, visual graph viewer.
- **v0.3:** Background workflows, real-time, OAuth, generated tests, portable layer extraction.
- **v1.0:** Production stability commitment, migrations, observability.

Full roadmap in [CASE.md](./CASE.md#14-roadmap).

## Stack

- **Runtime:** Bun (1.3+)
- **Language:** TypeScript, strict mode
- **Database:** SQLite via bun:sqlite (Postgres in v0.2)
- **ORM:** Drizzle
- **Frontend:** Server-rendered TSX with declared interactive islands
- **Styling:** Tailwind with token restrictions
- **Validation:** Zod

Why each: see [CASE.md section 7](./CASE.md#7-technical-stack).

## How to follow along

- Watch this repo. We commit in public.
- Read [CASE.md](./CASE.md) for the full thesis, citations, and design decisions.
- Open an issue if you want to push back, ask a question, or volunteer.

## License

MIT.

## A note to engineers

If your reaction is "this is over-engineered, why so many files," you are not wrong from your perspective. You are also not the customer.

bimi is for the person who could not ship her idea last year because she could not learn React fast enough, and who now has Claude as her engineer. She does not want a developer experience. She wants her app to exist, work, and not break.

If you want to help build the framework, we welcome that. The framework itself will be written by humans and agents together. We just will not be writing it for humans to use.