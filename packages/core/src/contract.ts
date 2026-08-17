import type { z } from 'zod';

export type SideEffectTag =
  | `db:write:${string}`
  | `db:read:${string}`
  | `job:${string}`
  | `api:${string}`;

export type AuthLevel = 'public' | 'user' | 'admin';

export interface RouteContract<
  In extends z.ZodTypeAny = z.ZodTypeAny,
  Out extends z.ZodTypeAny = z.ZodTypeAny,
  Errors extends readonly string[] = readonly string[],
  Effects extends readonly SideEffectTag[] = readonly SideEffectTag[],
> {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  auth: AuthLevel;
  input: In;
  output: Out;
  errors: Errors;
  sideEffects: Effects;
}

/**
 * Identity helper. Exists so contract literals infer as literal types
 * (via the `const` type-parameter modifier) without `as const` scattered
 * at every call site. bimi's static contract parser depends on
 * `sideEffects`/`errors` staying literal array expressions.
 */
export function defineContract<
  const In extends z.ZodTypeAny,
  const Out extends z.ZodTypeAny,
  const Errors extends readonly string[],
  const Effects extends readonly SideEffectTag[],
>(
  contract: RouteContract<In, Out, Errors, Effects>,
): RouteContract<In, Out, Errors, Effects> {
  return contract;
}
