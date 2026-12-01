import { parse } from '@babel/parser'
import { readFileSync } from 'node:fs'

const translations = JSON.parse(readFileSync(new URL('./src/workbenchUiZh.json', import.meta.url), 'utf8'))
const visibleAttributes = new Set([
  'alt', 'aria-label', 'aria-description', 'data-tooltip', 'description',
  'label', 'message', 'placeholder', 'resizeHandleLabel', 'title',
])

function jsxText(value) {
  const lines = value.split(/\r?\n/)
  return lines.map((line, index) => {
    const start = index === 0 ? line : line.trimStart()
    return index === lines.length - 1 ? start : start.trimEnd()
  }).filter(Boolean).join(' ')
}

export function localizeFreeCut() {
  return {
    name: 'deepoperation-freecut-localization',
    enforce: 'pre',
    transform(source, id) {
      // Only change UI text at build time. Media names, persisted project values,
      // internal identifiers and browser-side logic retain their source values.
      const file = id.replaceAll('\\', '/').split('?')[0]
      if (!file.endsWith('.tsx') || file.includes('.test.') ||
        !/\/src\/(features|shared\/ui|components\/ui)\//.test(file) || file.includes('/features/docs/')) return
      const { program } = parse(source, { sourceType: 'module', plugins: ['typescript', 'jsx'] })
      const edits = new Map()
      const localizedComponents = new Set()
      const lookup = (text, expressions = []) => Object.hasOwn(translations, text)
        ? 'workbenchUiText(' + JSON.stringify(text) + (expressions.length ? ', [' + expressions.map(node => source.slice(node.start, node.end)).join(', ') + ']' : '') + ')'
        : undefined

      function value(node, directAttribute = false, component) {
        if (!node) return
        if (node.type === 'ConditionalExpression') {
          value(node.consequent, false, component)
          value(node.alternate, false, component)
          return
        }
        if (node.type === 'LogicalExpression') {
          value(node.right, false, component)
          return
        }
        let replacement
        if (node.type === 'StringLiteral') replacement = lookup(node.value)
        if (node.type === 'TemplateLiteral') {
          const text = node.quasis.map((item, index) =>
            item.value.cooked + (index < node.expressions.length ? '{{' + index + '}}' : '')).join('')
          replacement = lookup(text, node.expressions)
        }
        if (!replacement) return
        edits.set(node.start, { end: node.end, replacement: directAttribute ? '{' + replacement + '}' : replacement })
        if (component) localizedComponents.add(component)
      }

      function visit(node, parent, component) {
        const name = node.id?.name ?? (parent?.type === 'VariableDeclarator' && parent.id.name)
        const isRenderFunction = ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(node.type)
        if (isRenderFunction && node.body.type === 'BlockStatement' && /^[A-Z]/.test(name || '')) component = node.body
        if (node.type === 'JSXText') {
          const text = jsxText(node.value)
          const replacement = lookup(text.trim())
          if (replacement) {
            const prefix = text.match(/^\s+/)?.[0] ?? ''
            const suffix = text.match(/\s+$/)?.[0] ?? ''
            edits.set(node.start, { end: node.end, replacement:
              '{' + JSON.stringify(prefix) + ' + ' + replacement + ' + ' + JSON.stringify(suffix) + '}' })
            if (component) localizedComponents.add(component)
          }
        }
        if (node.type === 'JSXAttribute' && visibleAttributes.has(node.name.name)) {
          if (node.value?.type === 'JSXExpressionContainer') value(node.value.expression, false, component)
          else value(node.value, true, component)
        }
        if (node.type === 'JSXExpressionContainer' && parent?.type !== 'JSXAttribute') value(node.expression, false, component)
        if (node.type === 'CallExpression' && node.callee.type === 'MemberExpression' && node.callee.object.name === 'toast') {
          value(node.arguments[0])
          const options = node.arguments[1]
          if (options?.type === 'ObjectExpression') {
            for (const property of options.properties) {
              if (property.key?.name === 'description') value(property.value)
              if (property.key?.name === 'action' && property.value.type === 'ObjectExpression') {
                value(property.value.properties.find(entry => entry.key?.name === 'label')?.value)
              }
            }
          }
        }
        for (const child of Object.values(node)) {
          if (Array.isArray(child)) {
            for (const item of child) if (item?.type) visit(item, node, component)
          } else if (child?.type) visit(child, node, component)
        }
      }

      visit(program)
      if (!edits.size) return
      for (const component of localizedComponents) {
        const start = component.directives.at(-1)?.end ?? component.start + 1
        edits.set(start, { end: start, replacement: '\n  useWorkbenchUiLanguage()\n' })
      }
      let output = source
      for (const [start, { end, replacement }] of [...edits.entries()].sort(([left], [right]) => right - left)) {
        output = output.slice(0, start) + replacement + output.slice(end)
      }
      const imported = new Set(program.body.filter(node => node.type === 'ImportDeclaration' && node.source.value === '@/workbenchUiText')
        .flatMap(node => node.specifiers.map(specifier => specifier.local.name)))
      const helpers = localizedComponents.size ? ['useWorkbenchUiLanguage', 'workbenchUiText'] : ['workbenchUiText']
      const imports = helpers.filter(name => !imported.has(name))
      return { code: imports.length ? "import { " + imports.join(', ') + " } from '@/workbenchUiText'\n" + output : output, map: null }
    },
  }
}
