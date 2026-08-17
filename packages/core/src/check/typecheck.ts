import { DiagnosticMessageChain, type Project } from 'ts-morph';
import type { CheckResult, Violation } from './types';

function flattenMessage(message: string | DiagnosticMessageChain): string {
  if (typeof message === 'string') return message;
  const next = message.getNext() ?? [];
  const rest = next.map(flattenMessage).join(' ');
  return [message.getMessageText(), rest].filter(Boolean).join(' ');
}

export function runTypecheck(project: Project): CheckResult {
  const diagnostics = project.getPreEmitDiagnostics();

  const violations: Violation[] = diagnostics.map((d) => {
    const sourceFile = d.getSourceFile();
    return {
      file: sourceFile?.getFilePath() ?? '<unknown>',
      line: d.getLineNumber() ?? 0,
      rule: 'typescript_diagnostic',
      declared: [],
      detected: [],
      fix: flattenMessage(d.getMessageText()),
    };
  });

  return { status: violations.length === 0 ? 'pass' : 'fail', violations };
}
