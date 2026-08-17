import path from 'node:path';
import { Project } from 'ts-morph';
import { auditSideEffects } from './audit';
import { runTypecheck } from './typecheck';
import type { CheckReport } from './types';

export function runCheck(appDir: string): CheckReport {
  const project = new Project({
    tsConfigFilePath: path.join(appDir, 'tsconfig.json'),
  });

  const typecheck = runTypecheck(project);

  const auditViolations = auditSideEffects(project);
  const side_effect_audit = {
    status: (auditViolations.length === 0 ? 'pass' : 'fail') as 'pass' | 'fail',
    violations: auditViolations,
  };

  const status = typecheck.status === 'pass' && side_effect_audit.status === 'pass' ? 'pass' : 'fail';

  return { status, checks: { typecheck, side_effect_audit } };
}
