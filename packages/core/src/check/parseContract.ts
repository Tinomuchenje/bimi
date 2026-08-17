import { Node, SyntaxKind, type SourceFile } from 'ts-morph';

export interface DeclaredEffect {
  tag: string;
  line: number;
}

export interface ParsedContract {
  file: string;
  sideEffects: DeclaredEffect[];
}

function literalText(node: Node): string {
  if (Node.isStringLiteral(node) || Node.isNoSubstitutionTemplateLiteral(node)) {
    return node.getLiteralText();
  }
  throw new Error(`non-literal entry (${node.getKindName()})`);
}

/**
 * Statically extracts the `sideEffects` array from a `*.contract.ts` file
 * without executing it. Requires `sideEffects` to be a literal array of
 * string/template literals — anything else (spread, computed, imported)
 * is a hard failure, not a silent skip, since the audit's guarantee
 * depends on this being exhaustive.
 */
export function parseContract(sourceFile: SourceFile): ParsedContract {
  const file = sourceFile.getFilePath();

  const property = sourceFile
    .getDescendantsOfKind(SyntaxKind.PropertyAssignment)
    .find((p) => p.getName() === 'sideEffects');

  if (!property) {
    throw new Error(`unparseable_contract: no 'sideEffects' field found in ${file}`);
  }

  const initializer = property.getInitializer();
  if (!initializer || !Node.isArrayLiteralExpression(initializer)) {
    throw new Error(`unparseable_contract: 'sideEffects' is not a literal array in ${file}`);
  }

  const sideEffects = initializer.getElements().map((el) => {
    let tag: string;
    try {
      tag = literalText(el);
    } catch (e) {
      throw new Error(
        `unparseable_contract: ${e instanceof Error ? e.message : String(e)} in ${file}:${el.getStartLineNumber()}`,
      );
    }
    return { tag, line: el.getStartLineNumber() };
  });

  return { file, sideEffects };
}
