#!/usr/bin/env bun
import path from 'node:path';
import { buildSideEffectGraph, runCheck } from '@bimi/core';

const appDir = path.resolve(import.meta.dir, '../apps/demo');
const [subcommand, arg] = process.argv.slice(2);

if (subcommand === undefined || subcommand === 'check') {
  const report = runCheck(appDir);
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.status === 'pass' ? 0 : 1);
} else if (subcommand === 'graph' && arg === 'side-effects') {
  const graph = buildSideEffectGraph(appDir);
  console.log(JSON.stringify(graph, null, 2));
} else {
  console.error(`Unknown command: ${[subcommand, arg].filter(Boolean).join(' ')}`);
  console.error('Usage: bun run scripts/check.ts [check | graph side-effects]');
  process.exit(1);
}
