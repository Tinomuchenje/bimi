import type { z } from 'zod';
import type { RouteContract } from './contract';
import { RouteError, type InferErrors } from './errors';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyContract = RouteContract<any, any, any, any>;

export interface RouteContext<C extends AnyContract> {
  fail(code: InferErrors<C>, message?: string): never;
}

// Deliberately Promise-only (not `Out | Promise<Out>`): a union return type
// suppresses TypeScript's excess-property check on the handler's returned
// object literal, which silently defeats output-shape enforcement. Route
// handlers touch `effects.*` (always async) in practice anyway.
export type RouteHandler<C extends AnyContract> = (
  input: z.infer<C['input']>,
  ctx: RouteContext<C>,
) => Promise<z.infer<C['output']>>;

export function defineRoute<C extends AnyContract>(contract: C, handler: RouteHandler<C>) {
  return async function handle(rawInput: unknown): Promise<z.infer<C['output']>> {
    const input = contract.input.parse(rawInput);
    const ctx: RouteContext<C> = {
      fail(code, message): never {
        throw new RouteError(code, message);
      },
    };
    const result = await handler(input, ctx);
    return contract.output.parse(result);
  };
}
