import path from 'node:path';
import { Project } from 'ts-morph';
import { parseContract } from '../check/parseContract';

export interface SideEffectGraphEntry {
  route: string;
  sideEffects: string[];
}

/**
 * Derives the side-effect graph from contracts alone — never reads
 * handler code. Answers "what writes to X?" by reading declarations,
 * not implementation, which is the whole point of CASE.md §5's graph.
 * Runs fine even while `bimi check`'s audit is failing.
 */
export function buildSideEffectGraph(appDir: string): SideEffectGraphEntry[] {
  const project = new Project({
    tsConfigFilePath: path.join(appDir, 'tsconfig.json'),
  });

  const contractFiles = project.getSourceFiles().filter((f) => f.getFilePath().endsWith('.contract.ts'));

  return contractFiles.map((f) => ({
    route: f.getFilePath(),
    sideEffects: parseContract(f).sideEffects.map((s) => s.tag),
  }));
}
