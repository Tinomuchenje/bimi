export { defineContract } from './contract';
export type { RouteContract, SideEffectTag, AuthLevel } from './contract';

// RouteError is exported as a type only — apps/demo can annotate with it
// but cannot construct one directly. Errors must be raised via
// ctx.fail(code) so every error path stays declared in the contract.
export type { RouteError, InferErrors } from './errors';

export { effects } from './effects';
export { defineRoute } from './defineRoute';
export type { RouteContext, RouteHandler } from './defineRoute';

export { runCheck } from './check/run';
export type { CheckReport, CheckResult, Violation } from './check/types';

export { buildSideEffectGraph } from './graph/sideEffects';
export type { SideEffectGraphEntry } from './graph/sideEffects';
