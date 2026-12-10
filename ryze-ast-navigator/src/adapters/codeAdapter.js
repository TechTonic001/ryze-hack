import { parse } from '@babel/parser'
import { indexTree } from './treeIndexer.js'

const transparentNodes = new Set([
  'Program',
  'BlockStatement',
  'ExpressionStatement',
])

const operatorNames = {
  '+': 'addition',
  '-': 'subtraction',
  '*': 'multiplication',
  '/': 'division',
  '%': 'remainder',
  '**': 'exponentiation',
  '===': 'strict equality',
  '==': 'equality',
  '!==': 'strict inequality',
  '!=': 'inequality',
  '<': 'less-than comparison',
  '<=': 'less-than-or-equal comparison',
  '>': 'greater-than comparison',
  '>=': 'greater-than-or-equal comparison',
}

function compact(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''
}

function nodeName(node) {
  return node.id?.name ?? node.key?.name ?? node.name ?? ''
}

function nodeLabel(node) {
  const name = nodeName(node)
  const labels = {
    ArrowFunctionExpression: 'Arrow function',
    FunctionDeclaration: 'Function declaration',
    FunctionExpression: 'Function expression',
    ForStatement: 'For loop',
    ForInStatement: 'For-in loop',
    ForOfStatement: 'For-of loop',
    WhileStatement: 'While loop',
    DoWhileStatement: 'Do-while loop',
    IfStatement: 'If condition',
    SwitchStatement: 'Switch condition',
    TryStatement: 'Try-catch block',
    VariableDeclaration: `${node.kind ?? 'Variable'} declaration`,
    ReturnStatement: 'Return statement',
    BreakStatement: 'Break statement',
    ContinueStatement: 'Continue statement',
    ThrowStatement: 'Throw statement',
    CallExpression: 'Function call',
    NewExpression: 'Create instance',
    ConditionalExpression: 'Conditional expression',
    LogicalExpression: `${operatorNames[node.operator] ?? 'Logical'} operation`,
    BinaryExpression: `${operatorNames[node.operator] ?? 'Binary'} operation`,
    AssignmentExpression: 'Assignment',
    UpdateExpression: 'Update value',
    UnaryExpression: 'Unary operation',
    Identifier: 'Identifier',
    StringLiteral: 'String value',
    NumericLiteral: 'Number value',
    BooleanLiteral: 'Boolean value',
    NullLiteral: 'Null value',
    ArrayExpression: 'Array',
    ObjectExpression: 'Object',
    ObjectProperty: 'Object property',
    MemberExpression: 'Property access',
    TemplateLiteral: 'Template string',
    AwaitExpression: 'Await expression',
    YieldExpression: 'Yield expression',
  }
  const label = labels[node.type] ?? node.type.replace(/([a-z])([A-Z])/g, '$1 $2')
  return name ? `${label}: ${name}` : label
}

function nodeSummary(node, label) {
  const name = nodeName(node)
  switch (node.type) {
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression':
      return name ? `Define the function "${name}".` : 'Define a function.'
    case 'ForStatement':
    case 'ForInStatement':
    case 'ForOfStatement':
      return 'Repeat a block of code for each loop step.'
    case 'WhileStatement':
    case 'DoWhileStatement':
      return 'Repeat a block of code while a condition is true.'
    case 'IfStatement':
      return 'Choose which block of code to run based on a condition.'
    case 'SwitchStatement':
      return 'Choose a block of code based on the value of an expression.'
    case 'TryStatement':
      return 'Run code and provide a handler for errors.'
    case 'VariableDeclaration':
      return `Create or update ${node.kind ?? 'a'} variable${node.declarations?.length === 1 ? '' : 's'}.`
    case 'ReturnStatement':
      return node.argument ? 'Send a value back from this function.' : 'Exit this function without a value.'
    case 'BreakStatement':
      return 'Exit the current loop or switch.'
    case 'ContinueStatement':
      return 'Move to the next iteration of the current loop.'
    case 'ThrowStatement':
      return 'Raise an error.'
    case 'BinaryExpression':
    case 'LogicalExpression':
      return `Combine two values using ${operatorNames[node.operator] ?? 'an operator'}.`
    case 'AssignmentExpression':
      return 'Store a value in a variable or property.'
    case 'CallExpression':
      return 'Run a function with the provided arguments.'
    case 'ArrayExpression':
      return 'Create a list of values.'
    case 'ObjectExpression':
      return 'Create a collection of named properties.'
    case 'Identifier':
      return `Refer to "${name}".`
    default:
      return label.endsWith('.') ? label : `${label}.`
  }
}

function isAstNode(value) {
  return value !== null && typeof value === 'object' && typeof value.type === 'string'
}

function adaptNode(node, source) {
  if (!isAstNode(node)) return []

  if (transparentNodes.has(node.type)) {
    const wrappedChildren = []
    for (const [key, value] of Object.entries(node)) {
      if (key === 'loc' || key === 'start' || key === 'end' || key === 'extra') continue
      if (Array.isArray(value)) {
        value.forEach((child) => {
          if (isAstNode(child)) wrappedChildren.push(...adaptNode(child, source))
        })
      } else if (isAstNode(value)) {
        wrappedChildren.push(...adaptNode(value, source))
      }
    }
    return wrappedChildren
  }

  const start = Number.isInteger(node.start) ? node.start : null
  const end = Number.isInteger(node.end) ? node.end : null
  const text =
    start !== null && end !== null
      ? compact(source.slice(start, end))
      : ''
  const label = nodeLabel(node)
  const adapted = {
    type: node.type,
    label,
    summary: nodeSummary(node, label),
    text,
    start,
    end,
    children: [],
  }

  for (const [key, value] of Object.entries(node)) {
    if (
      key === 'loc' ||
      key === 'start' ||
      key === 'end' ||
      key === 'extra' ||
      key === 'comments' ||
      key.endsWith('Comments')
    ) {
      continue
    }

    if (Array.isArray(value)) {
      value.forEach((child) => {
        if (isAstNode(child)) adapted.children.push(...adaptNode(child, source))
      })
    } else if (isAstNode(value)) {
      adapted.children.push(...adaptNode(value, source))
    }
  }

  return [adapted]
}

function flattenNodes(nodesById, rootId) {
  if (!rootId) return []
  return Object.values(nodesById)
}

export function parseCode(source) {
  if (typeof source !== 'string' || source.trim() === '') {
    return { nodesById: Object.create(null), rootId: null, items: [], error: 'Enter JavaScript code to parse.' }
  }

  try {
    const ast = parse(source, {
      sourceType: 'module',
      errorRecovery: true,
      plugins: ['jsx'],
    })
    const roots = adaptNode(ast.program, source)
    const adaptedRoot =
      roots.length === 1
        ? roots[0]
        : {
            type: 'ProgramContents',
            label: 'Program contents',
            summary: 'Top-level statements in this module.',
            text: compact(source),
            start: 0,
            end: source.length,
            children: roots,
          }
    const tree = indexTree(adaptedRoot, source)
    const recoveryErrors = ast.errors.map((error) => error.message).join(' ')

    return {
      ...tree,
      items: flattenNodes(tree.nodesById, tree.rootId),
      error: recoveryErrors,
    }
  } catch (error) {
    return {
      nodesById: Object.create(null),
      rootId: null,
      items: [],
      error: error instanceof Error ? error.message : 'Unable to parse this JavaScript input.',
    }
  }
}
