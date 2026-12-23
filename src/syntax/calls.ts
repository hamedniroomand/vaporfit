import { walkNodes } from './ast.ts';
import type { StaticImport, SyntaxNode } from './ast.ts';
import type { LocalValue } from './script.ts';

/** The names that one script block can see. An offset in the block starts at `base` in the SFC. */
export interface ScriptScope {
  imports: StaticImport[];
  locals: Map<string, LocalValue>;
  base: number;
}

/**
 * A call of an imported function. `args` is null when a spread hides the number of arguments.
 * `objects` has one entry for each argument: its object literal, or null for any other value.
 */
export interface ImportCall {
  imported: string;
  source: string;
  args: number | null;
  objects: (ObjectArgument | null)[];
  start: number;
}

/**
 * The keys that an object literal sets. A key with the value `false` sets nothing. `open` is true
 * when a spread or a computed key can set more keys.
 */
export interface ObjectArgument {
  keys: string[];
  open: boolean;
}

export interface ScriptCalls {
  instanceCalls: number[];
  slotCalls: number[];
  importCalls: ImportCall[];
}

export function recordCalls(program: SyntaxNode, scope: ScriptScope): ScriptCalls {
  const calls: ScriptCalls = { importCalls: [], instanceCalls: [], slotCalls: [] };
  walkNodes(program, node => {
    if (node.type !== 'CallExpression') return;
    const callee = unwrap(node.callee);
    noteImportCall(node, callee, scope, calls);
    noteDirectCall(callee, scope, calls);
    noteNamespaceCall(callee, scope, calls);
    noteSlotMember(callee, scope, calls);
  });
  return calls;
}

/** The import that a called name points to. An alias of an import counts. */
export function resolveCallee(
  name: string,
  scope: Pick<ScriptScope, 'imports' | 'locals'>,
): { imported: string; source: string } | null {
  const imported = scope.imports.find(item => item.local === name);
  if (imported !== undefined && imported.kind !== 'namespace') {
    return { imported: imported.imported, source: imported.source };
  }
  const local = scope.locals.get(name);
  if (local?.kind === 'alias') {
    const target = scope.imports.find(item => item.local === local.target);
    if (target !== undefined && target.kind !== 'namespace') {
      return { imported: target.imported, source: target.source };
    }
  }
  if (name === 'defineSlots') return { imported: 'defineSlots', source: 'vue' };
  return null;
}

/** A call of an imported name or of an alias of it, with its number of arguments. */
function noteImportCall(
  node: SyntaxNode,
  callee: SyntaxNode | undefined,
  scope: ScriptScope,
  calls: ScriptCalls,
): void {
  const calleeName = callee?.name;
  if (callee?.type !== 'Identifier' || calleeName === undefined || calleeName.length === 0) return;
  const resolved = resolveCallee(calleeName, scope);
  if (resolved === null) return;
  const args = node.arguments ?? [];
  calls.importCalls.push({
    args: args.some(arg => arg.type === 'SpreadElement') ? null : args.length,
    objects: args.map(arg => objectArgument(arg)),
    imported: resolved.imported,
    source: resolved.source,
    start: callee.start + scope.base,
  });
}

function objectArgument(node: SyntaxNode): ObjectArgument | null {
  if (node.type !== 'ObjectExpression') return null;
  const object: ObjectArgument = { keys: [], open: false };
  for (const property of node.properties ?? []) {
    const key = property.type === 'Property' ? staticKey(property) : null;
    if (key === null) object.open = true;
    else if (!isFalse(property.value)) object.keys.push(key);
  }
  return object;
}

/** The name of a key that is not computed: `name`, `'name'` or `1`. */
function staticKey(property: SyntaxNode): string | null {
  const { key } = property;
  if (property.computed === true || key === undefined) return null;
  if (key.type === 'Identifier') return key.name ?? null;
  if (key.type === 'Literal' && ['string', 'number'].includes(typeof key.value)) {
    return String(key.value);
  }
  return null;
}

function isFalse(value: unknown): boolean {
  const node = value as SyntaxNode | undefined;
  return node?.type === 'Literal' && node.value === false;
}

function noteDirectCall(
  callee: SyntaxNode | undefined,
  scope: ScriptScope,
  calls: ScriptCalls,
): void {
  const calleeName = callee?.name;
  if (callee?.type !== 'Identifier' || calleeName === undefined || calleeName.length === 0) return;
  const resolved = resolveCallee(calleeName, scope);
  if (resolved?.source === 'vue' && resolved.imported === 'getCurrentInstance') {
    calls.instanceCalls.push(callee.start + scope.base);
  }
  if (scope.locals.get(calleeName)?.kind === 'slot-fn') {
    calls.slotCalls.push(callee.start + scope.base);
  }
}

/** `Vue.getCurrentInstance()` with `import * as Vue from 'vue'`. */
function noteNamespaceCall(
  callee: SyntaxNode | undefined,
  scope: ScriptScope,
  calls: ScriptCalls,
): void {
  if (callee?.type !== 'MemberExpression' || callee.computed === true) return;
  if (callee.object?.type !== 'Identifier' || callee.property?.name !== 'getCurrentInstance')
    return;
  const objectName = callee.object.name;
  const namespace = scope.imports.find(
    item => item.kind === 'namespace' && item.local === objectName,
  );
  if (namespace?.source === 'vue') calls.instanceCalls.push(callee.start + scope.base);
}

function noteSlotMember(
  callee: SyntaxNode | undefined,
  scope: ScriptScope,
  calls: ScriptCalls,
): void {
  const objectName = callee?.object?.name;
  if (callee?.type !== 'MemberExpression' || callee.object?.type !== 'Identifier') return;
  if (objectName !== undefined && scope.locals.get(objectName)?.kind === 'slots') {
    calls.slotCalls.push(callee.start + scope.base);
  }
}

function unwrap(node: SyntaxNode | undefined): SyntaxNode | undefined {
  if (node?.type === 'ChainExpression') return node.expression;
  return node;
}
