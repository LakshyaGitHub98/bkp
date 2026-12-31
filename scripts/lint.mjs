import { readdir, readFile } from 'node:fs/promises'
import ts from 'typescript'

const root = new URL('../src/core/', import.meta.url)
let failures = 0
for (const name of await readdir(root, { recursive: true })) {
  if (!name.endsWith('.ts')) continue
  const source = ts.createSourceFile(name, await readFile(new URL(name, root), 'utf8'), ts.ScriptTarget.Latest, true)
  function report(node, message) {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
    console.error('src/core/' + name + ':' + (line + 1) + ' ' + message)
    failures++
  }
  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) &&
        !node.moduleSpecifier.text.startsWith('.')) report(node, 'Core imports must be local')
    if (node.kind === ts.SyntaxKind.AnyKeyword) report(node, 'Use a specific type')
    if (ts.isIdentifier(node) && ['window', 'document', 'fetch', 'localStorage', 'sessionStorage'].includes(node.text)) {
      report(node, 'Keep browser APIs outside the core')
    }
    if (ts.isPropertyAccessExpression(node) && node.expression.getText(source) === 'Math' && node.name.text === 'random') {
      report(node, 'Keep combat deterministic')
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
}
if (failures) process.exitCode = 1
else console.log('Core architecture checks passed.')
