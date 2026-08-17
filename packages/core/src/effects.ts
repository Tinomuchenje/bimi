/**
 * Type-level attempt at rejecting non-literal effect tags at the editor/tsc
 * level. This is a DX nicety, not the enforcement guarantee — TS inference
 * through a conditional type in parameter position is unreliable, so this
 * may or may not actually block a widened `string` argument in practice.
 * The real backstop is the AST literal check in check/audit.ts, which is
 * syntactic and does not depend on TS inference succeeding here.
 */
type LiteralOnly<T extends string> = string extends T ? never : T;

async function invoke<T>(fn: () => T | Promise<T>): Promise<T> {
  return await fn();
}

function write<T, const Tag extends string>(
  table: LiteralOnly<Tag>,
  fn: () => T | Promise<T>,
): Promise<T> {
  return invoke(fn);
}

function read<T, const Tag extends string>(
  table: LiteralOnly<Tag>,
  fn: () => T | Promise<T>,
): Promise<T> {
  return invoke(fn);
}

function job<T, const Tag extends string>(
  name: LiteralOnly<Tag>,
  fn: () => T | Promise<T>,
): Promise<T> {
  return invoke(fn);
}

function api<T, const Tag extends string>(
  service: LiteralOnly<Tag>,
  fn: () => T | Promise<T>,
): Promise<T> {
  return invoke(fn);
}

/**
 * Side-effecting primitives. Calls MUST be written directly as
 * `effects.write('table', ...)` etc. with a string-literal first argument
 * and MUST NOT be reached via destructuring (`const { write } = effects`) —
 * both are required for bimi check's static side-effect audit to see them.
 */
export const effects = { write, read, job, api };
