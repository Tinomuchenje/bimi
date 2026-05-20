# bimi: Verifiable Architecture for Autonomous Engineering

**Case Document v0.2**
**Date:** May 20, 2026
**Audience:** Founding builders, early contributors, agents reading this repo

---

## 1. Thesis

For sixty years, software engineering has assumed that understanding a system's behavior requires reading its implementation. Every code review, every onboarding, every incident response, every refactor begins with someone opening the source file and reconstructing what it does. Frameworks, naming conventions, comments, and tests all exist to make that reconstruction faster, but the underlying assumption holds: behavior lives in the code, and the code is the source of truth.

That assumption was reasonable when humans were the only authors and the only readers. It is no longer reasonable.

When agents author code, the cost of reading it is paid in tokens, latency, and hallucination risk on every iteration. When non-engineer humans direct the work, reading the implementation is not a meaningful option at all. When incidents happen and a different agent picks up the system six months later, the original conversation that produced the code is gone, and the new agent has to reconstruct the architecture from the artifacts themselves.

bimi proposes a different foundation:

> **Architecture should be reconstructible without reading implementation.**

This is the thesis. Everything else, contracts, specs, the verification loop, the graph view, the runtime choices, is the implementation of this thesis.

If architecture is reconstructible from declarative artifacts alone, then:
- A human can understand what an app does without reading its code
- An agent can plan a change without loading the full implementation into context
- A new agent can maintain the system without access to the original session
- Incidents can be triaged by querying the system's behavior, not by tracing through call stacks
- Compliance can be audited mechanically, not by interview

This is what we mean by **declarative behavioral architecture**: the structure of the system, its data flow, its side effects, its authorization boundaries, its hydration topology, is declared in machine-readable form and verified mechanically against the implementation. The implementation becomes a private conversation between agents, conducted in TypeScript, that produces something that matches the declared architecture or fails to compile.

The agent-first framing is not the thesis. It is the conclusion you reach when you take the thesis seriously and ask "if humans no longer read implementation, who does?"

## 2. Why This Matters Now

Three changes in 2025-2026 made this thesis tractable.

**LLM agents became capable enough to author production code.** Microsoft's internal Project Societas shipped 110,000 lines of production code that was 98% AI-generated, written by seven part-time engineers in 10 weeks [1]. Andrej Karpathy described his own flip from writing roughly 80% of his code to delegating roughly 80% of it to agents [2]. Generation is now cheap. Verification is the bottleneck.

**A new class of builder appeared with no engineering background but real product instincts.** Bolt.new went from $0 to $40M ARR in five months in early 2025, the second-fastest software product ramp in history [3]. These builders do not want to learn React's hydration model. They want their app to exist, work, and earn money. They are not the customer of "developer experience." They are the customer of *outcomes*.

**Verification primitives became standard.** Anthropic's MCP, the Linux Foundation's AGENTS.md (adopted by 60,000+ projects at launch), and the broader spec-driven development ecosystem [4][5][6] made it possible to ship machine-readable contracts that work across Claude Code, Cursor, Codex, and Gemini CLI. The substrate for declarative behavioral architecture now exists.

The window for this thesis is roughly 18 months. After that, either the major frameworks retrofit some version of it, or a category-defining framework establishes the standard. bimi is a bet on being the second.

## 3. Two Layers: Portable Standard, Reference Implementation

bimi is two things in one repo:

**Layer 1: The portable behavioral architecture standard.**
A specification format, a contract format, a side-effect declaration vocabulary, a graph representation, and a verification protocol. This layer is runtime-agnostic and could in principle run on top of Next.js, Express, Hono, or anything else. Its value is the *standard*, not the implementation.

**Layer 2: The opinionated reference runtime.**
A Bun + TypeScript + SQLite full-stack framework that implements the standard end-to-end. Its value is *proving the standard works*. Without it, the standard is theory. With it, the standard is something you can install and ship a real app with in an afternoon.

The reference runtime exists to demonstrate the portable layer. The portable layer exists because the reference runtime alone is too narrow a wedge. Both are needed in v0.1.

This is how successful ecosystems have historically bootstrapped: React + Create React App, Rails + ActiveRecord, Terraform + the AWS provider, Supabase + Postgres. The opinionated implementation makes the abstract standard real. The standard travels further than the implementation eventually does.

## 4. Who bimi is For

**The primary user:** a person with an idea, willingness to write a clear spec, and access to an agent (Claude Code, Cursor, Codex, whatever comes next). She is not an engineer. She might be a former product manager, a designer, a domain expert, a creator, an operator. She wants to ship a real working app, not a prototype.

**The implicit user:** the agent that builds and maintains her app.

**Four human-facing surfaces.** The human is the customer of:
- The **spec surface** (Markdown with structured headers, describes what the system does)
- The **contract surface** (typed declarations, describes how each piece behaves)
- The **verification surface** (`bimi check` output, tells her what is wrong)
- The **graph surface** (`bimi graph`, lets her query the system's architecture)

The human is *not* the customer of the implementation surface. Reading the TypeScript that implements a route is not something the framework optimizes for. That is the deliberate inversion.

**bimi is not for:**
- Engineers who enjoy fine-grained control of their stack
- Teams optimizing for a familiar React/Next ecosystem
- Anyone who measures framework quality by "developer experience" for humans authoring code
- Projects where the human writes the code and the agent assists

These users have great options. bimi is not one of them.

## 5. The Graph: How Architecture Becomes Queryable

If "architecture is reconstructible without reading implementation" is the thesis, then *what does architecture look like* when you don't reconstruct it from code? Our answer: as a graph.

The filesystem is the wrong abstraction at scale. With one concept per file, a 200-feature app has roughly 2,000 files. No human and no agent navigates that productively by browsing folders. They navigate by graph.

bimi maintains five graphs as first-class artifacts, derived mechanically from the contracts:

| Graph | Nodes | Edges | What it answers |
|---|---|---|---|
| **Contract graph** | routes, queries, mutations, pages, components, jobs | dependencies, calls, imports | "What depends on this mutation?" |
| **Side-effect graph** | code units | declared writes to tables, jobs, external APIs, emits | "What writes to the users table?" |
| **Data-flow graph** | inputs, transforms, outputs | flows between Zod schemas | "Where does this PII land?" |
| **Auth graph** | routes, pages, components | required auth level, role gates | "What is reachable without login?" |
| **Hydration graph** | pages, islands | client-interactive components | "What ships to the browser?" |

The `bimi graph` command emits any of these as JSON, as a Mermaid diagram, or as a queryable index. An agent answering "where does the welcome email get triggered" runs `bimi graph side-effects --filter 'job:send_welcome_email'` and gets a one-line answer. An engineer debugging an incident at 2am runs `bimi graph auth --filter 'auth:public'` and audits every public endpoint in one screen.

This is the human's primary interface during debugging. **An incident should never require traversing 15 files to triage.** The graph is the architecture; the files are an artifact of how the graph was implemented.

Two consequences worth flagging:

1. **The graph is the durable artifact.** If bimi as a framework dies, the contracts and graphs can be exported and ingested by whatever comes next. The framework is the wrapper; the graph is the architecture.

2. **The graph is what makes "implementation reading is optional" actually true.** Without it, contracts are just scattered metadata files. With it, the contracts compose into a queryable model of the entire system.

## 6. Design Principles

These are the non-negotiables. Every feature either obeys them or is rejected.

### 6.1 Contracts before code
Every route, query, mutation, page, component, and job has a sibling `.contract.ts` file declaring its inputs, outputs, errors, side effects, and authentication requirements. bimi generates the implementation signature from the contract. An implementation cannot violate it.

**Why:** *Spec-Driven Development* (arXiv, Feb 2026): "By providing AI with unambiguous, executable contracts, SDD enhances the reliability of coding agents" [7]. Human-refined specifications reduce LLM-generated code errors by up to 50% [7]. Tessl raised $125M at a reported $750M valuation on this thesis [8].

The moat is not "agents struggle without contracts." The moat is **contracts produce verifiable systems**. That property is independent of model capability and gets more valuable, not less, as models improve.

### 6.2 Specs are the human interface
Humans write `.spec.md` files with YAML frontmatter and prose. Specs declare what the feature does, what counts as success, and which directories the agent is allowed to modify. The agent reads the spec, writes the code, and bimi verifies the code matches the spec.

### 6.3 Side effects are declared, audited, and graphed
Every contract declares its `sideEffects`. The framework's audit detects undeclared side effects at compile time. The side-effect graph makes the entire system's mutation surface queryable.

This is one of bimi's strongest differentiators. Agent systems fail most dangerously in hidden mutations, unintended writes, and silent behavior drift. Declared side effects make these failures mechanically detectable.

### 6.4 One concept per file
Every file has one mechanical role. One route handler per file. One database table per file. One component per folder. One background job per file.

This trades human-local readability for agent-local predictability and graph-clean derivation. The graph view from Section 5 is what makes this trade safe at scale; without it, file explosion would be a real problem.

### 6.5 Explicit over implicit
No auto-imports. No barrel files. No magic file-system routing that hides what is exported. No "use client" sprinkled to mark hydration. No global middleware that runs on every request. Every import names its source. Every component declares its interactivity in its contract.

**Why:** Armin Ronacher, *Agentic Coding Recommendations*: "Agents struggle with Python's magic (eg: Pytest's fixture injection) or complex runtime challenges" [9]. Magic is invisible to graphs and invisible to verification.

### 6.6 Machine-readable everything
Every error message, every test failure, every lint warning is emitted as structured JSON with `file`, `line`, `rule`, and `fix_suggestion`. Human-readable rendering is derived from the JSON, not the other way around.

### 6.7 No new syntax
TypeScript only. No new DSL. No `.framework` files. No custom file extensions.

**Why:** Wasp's May 2026 post-mortem, *"5 Years and $5M Later: Inventing a New Programming Language for Web Development Was a Mistake"* [10]. We take this lesson directly.

### 6.8 Sub-15-second verification loop
`bimi check` runs typecheck, contract conformance, side-effect audit, hydration audit, tests, and spec coverage in under 15 seconds on a 50K-LOC codebase.

**Why:** Convex's three ingredients for successful autonomous coding: "tight automatic feedback loops, standard procedural code, and strong foolproof abstractions" [11]. Verification throughput is the scaling bottleneck of agentic engineering. Generation is cheap. Verification is scarce.

### 6.9 Humans architect, agents implement, humans debug
The boundary is formal. Specs are human-owned. Implementation files are agent-owned. When something goes wrong in production, humans debug *through the graph*, not through the files. The framework optimizes for all three modes.

## 7. Technical Stack

### 7.1 Runtime: Bun
Bun 1.3 is the chosen runtime for the reference implementation. Reasons:

**Performance.** bun:sqlite is 3-6x faster than better-sqlite3 [12]. HTTP throughput is 2.5x faster than Node.js. Cold starts are 8-15ms. Test runner is 7.6x faster than Jest+ts-jest [13]. For an agent that runs `bimi check` after every change, this is the difference between a 12-second loop and a 90-second loop.

**Toolchain consolidation.** One binary replaces Node, npm, Webpack, Jest, dotenv, and ts-node. Fewer config files. Fewer version incompatibilities.

**Tradeoff acknowledged.** Bun has roughly 4,700 open issues vs Node's 1,700. Native addon compatibility is incomplete. bimi will not depend on any node-gyp compiled package.

Bun is the right choice for the reference runtime today. It is not the moat. The portable layer (contracts, specs, side-effect declarations, the graph format) is runtime-agnostic and can be ported to Node, Deno, or successor runtimes as the ecosystem evolves.

### 7.2 Language: TypeScript with strict mode
The most heavily trained programming language with strong static types. Types are the cheapest verification an agent gets. Strict mode is non-negotiable.

### 7.3 Database: SQLite (via bun:sqlite), Postgres-ready
SQLite is the default for v0.1. Zero infrastructure to set up, synchronous API, single-file portability. Postgres ships in v0.2 as a config switch. Drizzle is the ORM because its SQL-first design is closer to what agents already know than Prisma's generated client.

### 7.4 Frontend: Server-rendered TSX with declared islands
React's component model is well-trained, but its hydration model is implicit and graph-hostile. bimi uses TSX but inverts the hydration default: all pages server-render, interactive components are declared in the page contract under `islands`, never via inline `"use client"` directives.

### 7.5 Styling: Tailwind, token-restricted
Tailwind utility classes with arbitrary-value escape hatches disabled. All design tokens in `/styles/tokens.ts`.

### 7.6 Validation: Zod everywhere
Zod schemas back every contract. One source of truth for types, runtime validators, OpenAPI specs, and graph node shapes.

## 8. File Structure

```
my-app/
├── specs/                          # Human-authored intent
├── contracts/                      # Domain-level contracts
├── schema/                         # One table per file
├── routes/                         # HTTP API (one handler per file)
├── pages/                          # One URL = one folder
├── components/                     # One component per folder
├── queries/                        # One query per file
├── mutations/                      # One mutation per file
├── jobs/                           # Background work
├── state/                          # Client state stores (when needed)
├── styles/tokens.ts                # Design tokens
├── AGENTS.md
├── CLAUDE.md
├── bimi.config.ts
└── package.json
```

## 9. The Contract System

### 9.1 Route contract
```typescript
// routes/api.users.post.contract.ts
import { z } from 'zod';

export const contract = {
  method: 'POST',
  path: '/api/users',
  auth: 'public',
  input: z.object({
    email: z.string().email(),
    name: z.string().min(1).max(100),
  }),
  output: z.object({
    id: z.string(),
    email: z.string(),
    createdAt: z.string(),
  }),
  errors: ['EMAIL_TAKEN', 'INVALID_INPUT'],
  sideEffects: [
    'db:write:users',
    'job:send_welcome_email',
  ],
} as const;
```

The handler imports `contract`. The framework provides `defineRoute(contract, handler)` with strong types. The agent cannot return the wrong shape, write to an undeclared table, or raise an error code outside the declared set. The framework enforces all three.

### 9.2 Spec
```markdown
---
domain: users
agents_may_modify:
  - routes/api.users.*
  - queries/get_user_*
  - mutations/create_user.ts
  - pages/users.*
agents_may_not_modify:
  - schema/users.ts
  - contracts/users.ts
acceptance:
  - id: signup-happy-path
    description: User can sign up with email and name
  - id: signup-duplicate-email
    description: Duplicate emails return EMAIL_TAKEN
  - id: signup-welcome-email
    description: Welcome email fires within 30 seconds
---

# Users

Users sign up with email and name. We do not currently support OAuth.
Names are 1-100 characters, no HTML. Emails are unique and case-insensitive.
```

## 10. The Verification Loop: `bimi check`

```bash
$ bimi check --format=json
```

```json
{
  "status": "fail",
  "checks": {
    "typecheck": { "status": "pass", "duration_ms": 1840 },
    "contract_conformance": { "status": "pass", "duration_ms": 920 },
    "side_effect_audit": {
      "status": "fail",
      "duration_ms": 340,
      "violations": [
        {
          "file": "routes/api.users.post.ts",
          "line": 23,
          "rule": "undeclared_side_effect",
          "declared": ["db:write:users", "job:send_welcome_email"],
          "detected": ["db:write:users", "db:write:audit_log", "job:send_welcome_email"],
          "fix": "Add 'db:write:audit_log' to contract.sideEffects, or remove the audit_log write"
        }
      ]
    },
    "hydration_audit": { "status": "pass", "duration_ms": 180 },
    "tests": { "status": "pass", "passed": 47, "failed": 0, "duration_ms": 2200 },
    "spec_coverage": {
      "status": "warn",
      "covered": 11,
      "total": 12,
      "missing": [
        { "spec": "dashboard.spec.md", "acceptance_id": "export-csv" }
      ]
    },
    "graph_consistency": { "status": "pass", "duration_ms": 90 }
  }
}
```

Every violation names the file, the rule, and the fix. The agent's loop: read spec → write code → `bimi check` → parse JSON → fix → repeat. **`bimi check` is the heartbeat of the system.** The framework is the wrapper; the runtime is the substrate; the graph is the architecture; `bimi check` is the heartbeat.

## 11. Why Existing Frameworks Cannot Retrofit This

The most predictable objection: "Why not just add contracts and side-effect audits to Next.js, Express, or Rails?"

The honest answer: because those frameworks were designed around five assumptions that are structurally incompatible with declarative behavioral architecture.

| Existing frameworks assume | bimi requires |
|---|---|
| **Implementation-first architecture.** Behavior lives in the code; metadata (decorators, comments, OpenAPI) is derived later. | **Contract-first architecture.** Behavior is declared first; implementation conforms. |
| **Implicit conventions.** "Server actions go here, hooks behave like this, middleware runs in this order." Knowledge lives in human heads. | **Explicit declarations.** Every behavior is named in a machine-readable artifact. |
| **Human-local reasoning.** A developer holds the architecture in her head and reads code to verify. | **Graph reasoning.** The architecture is mechanically derivable; verification is mechanical. |
| **Runtime dynamism.** Routes can be added at runtime, middleware composed dynamically, behavior reflected at request time. | **Static architecture.** Side effects, routes, and contracts are knowable before the app runs. |
| **Framework magic.** Productivity comes from terse code that does a lot implicitly. | **Verifiable explicitness.** Productivity comes from architecture you don't have to read code to understand. |

Retrofitting bimi onto Next.js would require disabling middleware composition, file-system routing, server actions, server components' implicit boundary, and most of the React hooks ecosystem. At that point you have a bimi-shaped lump inside Next.js, which is strictly worse than bimi alone. The implementation surface is genuinely smaller and faster when the runtime is co-designed with the contracts.

This is also why bimi is *not* "OpenAPI but bigger." OpenAPI is a derived artifact: you write the code, then describe it. bimi inverts this: you declare the architecture, then the code is verified against it. The direction of derivation is the entire point.

## 12. What We Are Giving Up

- **Human-authored productivity.** A small feature spans 10-15 files. Engineers will call it over-engineered. The graph view is the mitigation, not the file structure.
- **The Next.js / React NPM ecosystem.** Anything that assumes Next.js conventions will not drop in. bimi will rebuild primitives or stay polyglot at the edges.
- **Drop-in auth libraries.** Most assume Next or Express middleware. bimi ships a built-in auth module in v0.1 (email + password + session).
- **Familiarity.** bimi will look strange to engineers. We commit to keeping it strange.
- **A large ecosystem on day one.** Network effects compound; we start at zero.

## 13. Risk Register

| Risk | Likelihood | Mitigation |
|---|---|---|
| Bun production stability issues | Medium | Build with Node-fallback in mind; portable layer is runtime-agnostic. |
| Frontier model navigates Next.js as easily as bimi | Medium | Moat is not "agents struggle with hooks." Moat is "contracts produce verifiable systems." That advantage compounds with model capability, not against it. |
| Token-efficiency claims don't replicate independently | High for self-reported | bimi publishes benchmark code and methodology; anyone can rerun. |
| Engineers reject the aesthetic, blocking word-of-mouth | High in year one | bimi is not selling to engineers. It's selling to non-engineer builders and agent-orchestrating indie hackers. |
| **Operational cognition collapse: humans cannot debug production incidents because they cannot traverse the agent-generated graph quickly** | **Medium-high** | **The graph view is the primary human interface during incidents. `bimi graph` must be fast, queryable, and visual. If debugging requires reading 15 files, the framework has failed.** |
| **bimi becomes "enterprise ceremony": correct architecturally but slow and miserable to work in** | **Medium** | **Every feature is evaluated against "does this make a 2am incident faster or slower to triage?" If slower, it doesn't ship.** |
| AGENTS.md + MCP become so good no framework affordance matters | Low-medium | bimi's structural advantages (contracts, declared side effects, graph derivation) persist even with perfect agent tooling. |
| A well-funded competitor lands first | High | Open source first. Framework is the wedge, the portable standard is the moat. |

## 14. Roadmap

### v0.1 (target: 8 weeks)
- Bun + TypeScript + SQLite + Drizzle scaffold
- Route contracts with side-effect audit
- Page contracts with hydration audit
- `bimi check` with typecheck, contract conformance, side-effect audit, tests, graph consistency
- **`bimi graph` v1**: contract graph, side-effect graph, auth graph as queryable JSON
- AGENTS.md, CLAUDE.md, llms.txt auto-generation
- MCP docs server with five core tools, including a `query_graph` tool
- Two reference apps: a todo app and a blog
- Published benchmark comparing tokens vs Next.js + Supabase

### v0.2 (weeks 9-16)
- Postgres support behind a config switch
- Component contracts with full a11y audit
- Spec coverage measurement
- Job system with retry contracts
- Auth module (email + password + session)
- Visual graph viewer (Mermaid + interactive HTML)
- Bun single-binary deployment

### v0.3
- Background workflows
- Real-time subscriptions
- Test scenario generation from contracts
- OAuth providers
- **Portable layer extraction:** publish the bimi standard as a separate spec, runnable on top of Next.js or Express as a verification overlay

### v1.0
- Production stability commitment
- Migrations (schema and spec)
- Observability hooks
- Postgres parity with SQLite

## 15. Distribution Plan

- **Week 1:** Public repo with this case document and a README. No implementation code yet. Validate the thesis publicly before building.
- **Week 2-3:** Scaffolding, basic route system, contract format.
- **Week 4-5:** First end-to-end working example with `bimi check` v0 and `bimi graph` v0.
- **Week 6-7:** MCP server. Build a real app using Claude Code only.
- **Week 8:** Public benchmark vs Next.js+Supabase. Publish numbers, open-source the harness.
- **Week 9+:** Iterate based on early adopters. Resist all feature requests that violate the design principles.

## 16. What We Are Not

- We are not a no-code platform. Humans still write specs. Agents still write code.
- We are not a code generator with a UI. We are a runtime framework + verification engine + graph layer + MCP server.
- We are not an agent orchestrator (that is Mastra's space). Agents come from outside. We are the substrate they operate on.
- We are not a competitor to Cursor or Claude Code. We are downstream of them.
- We are not "OpenAPI for AI." OpenAPI is derived from code. bimi derives code from declarations.

## 17. Open Questions

1. Spec format: Markdown with YAML frontmatter (current) or typed `.spec.ts`? Lean: Markdown with a parser that produces a typed object.
2. Migrations when a spec changes in a backward-incompatible way? Deferred to v0.2.
3. SSR: ship our own, or strip-down React? Lean: minimal React on the server, no Next router, no hooks magic.
4. Graph storage: in-memory regeneration on every `bimi check`, or persistent SQLite-backed index? Lean: persistent for v0.2, in-memory for v0.1.
5. Portable layer extraction: when does the bimi standard become a separate spec that runs on other runtimes? Lean: v0.3, after the reference runtime has proven the model.

## References

[1] Mark Russinovich and Scott Hanselman, reported by InfoQ, April 2026. *Microsoft's Russinovich and Hanselman Warn AI Is Hollowing out the Junior Developer Pipeline.* https://www.infoq.com/news/2026/04/junior-developer-pipeline-crisis/

[2] Andrej Karpathy, Sequoia AI Ascent 2026 keynote, *"Vibe Coding Was Just the Warmup."* https://analyticsdrift.com/andrej-karpathy-agentic-engineering-software-3/

[3] Bolt.new growth journey, *Growth Unhinged*, 2025. https://www.growthunhinged.com/p/boltnew-growth-journey

[4] Linux Foundation, *"Announces the Formation of the Agentic AI Foundation,"* December 9, 2025. https://www.prnewswire.com/news-releases/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation-aaif-anchored-by-new-project-contributions-including-model-context-protocol-mcp-goose-and-agentsmd-302636897.html

[5] Augment Code, *"What Is Spec-Driven Development? A Complete Guide,"* April 2026. https://www.augmentcode.com/guides/what-is-spec-driven-development

[6] Anthropic, Model Context Protocol documentation. https://modelcontextprotocol.io/

[7] *Spec-Driven Development: From Code to Contract in the Age of AI Coding Assistants,* arXiv, February 2026. https://arxiv.org/html/2602.00180v1

[8] Tessl funding, *Fortune*, November 14, 2024. https://fortune.com/2024/11/14/tessl-funding-ai-software-development-platform/

[9] Armin Ronacher, *"Agentic Coding Recommendations,"* June 12, 2025. https://lucumr.pocoo.org/2025/6/12/agentic-coding/

[10] Matija Sosic, *"5 Years and $5M Later: Inventing a New Programming Language for Web Development Was a Mistake,"* Wasp, May 13, 2026. https://wasp.sh/blog/2026/05/13/new-language-for-web-dev-was-a-mistake

[11] Convex, *"Introducing Fullstack-Bench."* https://stack.convex.dev/introducing-fullstack-bench

[12] Bun documentation, *"bun:sqlite module."* https://bun.com/reference/bun/sqlite

[13] TechBytes, *"Bun 1.2 Deep Dive,"* April 9, 2026. https://techbytes.app/posts/bun-1-2-full-stack-framework-http-sqlite-test-runner/

---

*This document is the foundational reference for bimi. Every implementation decision should be checked against the principles in Section 6. Where the document conflicts with implementation, the document is wrong and should be updated, not silently violated.*
