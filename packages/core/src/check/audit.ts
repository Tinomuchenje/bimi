import { Node, SyntaxKind, type Project } from 'ts-morph';
import { parseContract } from './parseContract';
import type { Violation } from './types';

const EFFECT_METHODS = new Set(['write', 'read', 'job', 'api']);

function isRouteFile(filePath: string): boolean {
  return filePath.includes('/routes/') && !filePath.endsWith('.contract.ts') && !filePath.endsWith('.test.ts');
}

function literalText(node: Node): string | null {
  if (Node.isStringLiteral(node) || Node.isNoSubstitutionTemplateLiteral(node)) {
    return node.getLiteralText();
  }
  return null;
}

function tagFor(method: string, resource: string): string {
  return method === 'write' || method === 'read' ? `db:${method}:${resource}` : `${method}:${resource}`;
}

/**
 * Statically diffs each route handler's actual `effects.*(...)` calls
 * against its sibling contract's declared `sideEffects`. Purely structural:
 * never imports or executes route/contract code, so it's unaffected by
 * which branches happen to run at request time.
 */
export function auditSideEffects(project: Project): Violation[] {
  const violations: Violation[] = [];
  const routeFiles = project.getSourceFiles().filter((f) => isRouteFile(f.getFilePath()));

  for (const routeFile of routeFiles) {
    const contractPath = routeFile.getFilePath().replace(/\.ts$/, '.contract.ts');
    const contractFile = project.getSourceFiles().find((f) => f.getFilePath() === contractPath);
    if (!contractFile) continue; // not a contract-backed route file — nothing to audit

    let declared: { tag: string; line: number }[];
    try {
      declared = parseContract(contractFile).sideEffects;
    } catch (e) {
      violations.push({
        file: contractPath,
        line: 1,
        rule: 'unparseable_contract',
        declared: [],
        detected: [],
        fix: e instanceof Error ? e.message : String(e),
      });
      continue;
    }
    const declaredSet = new Set(declared.map((d) => d.tag));

    const defineRouteCall = routeFile
      .getDescendantsOfKind(SyntaxKind.CallExpression)
      .find((c) => c.getExpression().getText() === 'defineRoute');
    if (!defineRouteCall) continue;

    const handlerArg = defineRouteCall.getArguments()[1];
    if (!handlerArg) continue;

    // Destructuring `effects` defeats the static scan — flag it explicitly
    // rather than silently missing the effect calls it hides.
    for (const decl of routeFile.getDescendantsOfKind(SyntaxKind.VariableDeclaration)) {
      const init = decl.getInitializer();
      if (init?.getText() === 'effects' && Node.isObjectBindingPattern(decl.getNameNode())) {
        violations.push({
          file: routeFile.getFilePath(),
          line: decl.getStartLineNumber(),
          rule: 'non_literal_effect_tag',
          declared: [...declaredSet],
          detected: [],
          fix: "Call 'effects.<method>(...)' directly instead of destructuring 'effects' — required for the static side-effect audit.",
        });
      }
    }

    const detected: { tag: string; line: number }[] = [];

    for (const call of handlerArg.getDescendantsOfKind(SyntaxKind.CallExpression)) {
      const callee = call.getExpression();
      if (!Node.isPropertyAccessExpression(callee)) continue;
      if (callee.getExpression().getText() !== 'effects') continue;
      const method = callee.getName();
      if (!EFFECT_METHODS.has(method)) continue;

      const firstArg = call.getArguments()[0];
      const resource = firstArg ? literalText(firstArg) : null;
      if (resource === null) {
        violations.push({
          file: routeFile.getFilePath(),
          line: call.getStartLineNumber(),
          rule: 'non_literal_effect_tag',
          declared: [...declaredSet],
          detected: [],
          fix: `effects.${method}(...) must take a string literal as its first argument — required for the static side-effect audit.`,
        });
        continue;
      }

      detected.push({ tag: tagFor(method, resource), line: call.getStartLineNumber() });
    }

    const detectedSet = new Set(detected.map((d) => d.tag));

    for (const d of detected) {
      if (!declaredSet.has(d.tag)) {
        violations.push({
          file: routeFile.getFilePath(),
          line: d.line,
          rule: 'undeclared_side_effect',
          declared: [...declaredSet],
          detected: [...detectedSet],
          fix: `Add '${d.tag}' to contract.sideEffects, or remove the effects call at this line.`,
        });
      }
    }

    for (const d of declared) {
      if (!detectedSet.has(d.tag)) {
        violations.push({
          file: contractPath,
          line: d.line,
          rule: 'declared_but_unused_side_effect',
          declared: [...declaredSet],
          detected: [...detectedSet],
          fix: `'${d.tag}' is declared but never emitted by the handler — remove it or add the matching effects call.`,
        });
      }
    }
  }

  return violations;
}
