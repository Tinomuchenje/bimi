/**
 * Compile-only spike proving (or disproving) defineRoute's type-level
 * guarantees. Run via `bun run typecheck:core` (tsc --noEmit). If any
 * `@ts-expect-error` below stops being an error, tsc reports
 * "Unused '@ts-expect-error' directive" and this file fails to typecheck —
 * that's the signal the guarantee has silently broken.
 */
import { z } from 'zod';
import { defineContract } from './contract';
import { defineRoute } from './defineRoute';

const contract = defineContract({
  method: 'POST',
  path: '/api/widgets',
  auth: 'public',
  input: z.object({ name: z.string() }),
  output: z.object({ id: z.string(), name: z.string() }),
  errors: ['NAME_TAKEN'],
  sideEffects: ['db:write:widgets'],
});

// Valid handler: compiles clean.
defineRoute(contract, async (input, ctx) => {
  if (input.name === 'taken') ctx.fail('NAME_TAKEN');
  return { id: '1', name: input.name };
});

// Wrong return shape (missing required field) — must be rejected.
// @ts-expect-error - missing required 'name' field on the output shape
defineRoute(contract, async (input) => {
  return { id: '1' };
});

// KNOWN GAP (verified, not assumed): an extra field on the returned literal
// compiles cleanly here even though 'extra' isn't part of the output shape.
// TS's excess-property check doesn't survive this deep a generic-inference
// chain (contract -> inferred C -> RouteHandler<C> -> contextual return
// type), and Zod's default .parse() at runtime silently strips unknown
// keys rather than rejecting them. Missing/wrong-type required fields ARE
// caught (see the case above) — only surplus fields slip through both
// layers. Fixing this would need contract.output to use z.object(...).strict()
// and/or a differently-shaped generic signature; out of scope for this PoC.
defineRoute(contract, async (input) => {
  return { id: '1', name: input.name, extra: true };
});

// Undeclared error code — must be rejected.
defineRoute(contract, async (input, ctx) => {
  // @ts-expect-error - 'NOT_A_REAL_CODE' is not in contract.errors
  ctx.fail('NOT_A_REAL_CODE');
  return { id: '1', name: input.name };
});
