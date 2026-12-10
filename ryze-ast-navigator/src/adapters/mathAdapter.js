import { parse as parseMathExpression } from 'mathjs'
import { indexTree } from './treeIndexer.js'

const operators = {
  '+': {
    label: 'Addition',
    phrase: (left, right) => `the sum of ${left} and ${right}`,
    summary: (left, right) => `Add ${left} and ${right}.`,
  },
  '-': {
    label: 'Subtraction',
    phrase: (left, right) => `the difference of ${left} and ${right}`,
    summary: (left, right) => `Subtract ${right} from ${left}.`,
  },
  '*': {
    label: 'Multiplication',
    phrase: (left, right) => `${left} times ${right}`,
    summary: (left, right) => `Multiply ${left} by ${right}.`,
  },
  '/': {
    label: 'Division',
    phrase: (left, right) => `${left} divided by ${right}`,
    summary: (left, right) => `Divide ${left} by ${right}.`,
  },
  '^': {
    label: 'Exponentiation',
    phrase: (base, exponent) => {
      if (exponent === '2') return `${base} squared`
      if (exponent === '3') return `${base} cubed`
      return `${base} to the power of ${exponent}`
    },
    summary: (base, exponent) => {
      if (exponent === '2') return `Square ${base}.`
      if (exponent === '3') return `Cube ${base}.`
      return `Raise ${base} to the power of ${exponent}.`
    },
  },
}

const functionNames = {
  sqrt: {
    label: 'Square Root',
    phrase: (argument) => `the square root of ${argument}`,
    summary: (argument) => `Take the square root of ${argument}.`,
  },
  sin: {
    label: 'Sine',
    phrase: (argument) => `the sine of ${argument}`,
    summary: (argument) => `Find the sine of ${argument}.`,
  },
  cos: {
    label: 'Cosine',
    phrase: (argument) => `the cosine of ${argument}`,
    summary: (argument) => `Find the cosine of ${argument}.`,
  },
  tan: {
    label: 'Tangent',
    phrase: (argument) => `the tangent of ${argument}`,
    summary: (argument) => `Find the tangent of ${argument}.`,
  },
  log: {
    label: 'Logarithm',
    phrase: (argument) => `the logarithm of ${argument}`,
    summary: (argument) => `Find the logarithm of ${argument}.`,
  },
  abs: {
    label: 'Absolute Value',
    phrase: (argument) => `the absolute value of ${argument}`,
    summary: (argument) => `Find the absolute value of ${argument}.`,
  },
  exp: {
    label: 'Exponential',
    phrase: (argument) => `e to the power of ${argument}`,
    summary: (argument) => `Raise e to the power of ${argument}.`,
  },
}

function childNodes(node) {
  if (node.type === 'ParenthesisNode') return [node.content]
  if (node.type === 'FunctionNode') return node.args ?? []
  if (node.type === 'OperatorNode') return node.args ?? []

  const children = []
  if (typeof node.forEach === 'function') {
    node.forEach((child) => {
      if (child && child !== node.fn) children.push(child)
    })
  }
  return children
}

function spokenValue(node, children) {
  if (node.type === 'ParenthesisNode') return children[0]?.spoken ?? ''

  if (node.type === 'OperatorNode') {
    const operation = operators[node.op]
    if (operation) {
      if (children.length === 1) {
        return node.op === '-' ? `negative ${children[0].spoken}` : children[0].spoken
      }
      return operation.phrase(children[0]?.spoken ?? 'the first value', children[1]?.spoken ?? 'the second value')
    }
  }

  if (node.type === 'FunctionNode') {
    const name = node.fn?.name ?? ''
    const operation = functionNames[name]
    const argument = children[0]?.spoken ?? 'the input'
    return operation ? operation.phrase(argument) : `the result of ${name || 'this function'} applied to ${argument}`
  }

  if (node.type === 'SymbolNode') return node.name
  if (node.type === 'ConstantNode') {
    if (node.value === Math.PI) return 'pi'
    if (node.value === Math.E) return 'e'
    return String(node.value)
  }
  if (node.type === 'ArrayNode') return 'this list of values'
  if (node.type === 'ParenthesisNode') return children[0]?.spoken ?? 'this expression'
  return node.toString()
}

function describe(node, children) {
  const type = node.type
  const operation = type === 'OperatorNode' ? operators[node.op] : null
  const functionName = type === 'FunctionNode' ? node.fn?.name ?? '' : ''
  const functionOperation = functionNames[functionName]
  const spoken = spokenValue(node, children)

  if (operation) {
    const left = children[0]?.spoken ?? 'the first value'
    const right = children[1]?.spoken ?? 'the second value'
    return {
      label: operation.label,
      category: operation.label,
      summary:
        children.length === 1
          ? node.op === '-'
            ? `Find the negative of ${left}.`
            : `Apply the ${operation.label.toLowerCase()} operation to ${left}.`
          : operation.summary(left, right),
      spoken,
    }
  }

  if (type === 'FunctionNode') {
    const argument = children.map((child) => child.spoken).join(' and ') || 'the input'
    return {
      label: functionOperation?.label ?? `${functionName || 'Function'} Function`,
      category: functionOperation?.label ?? 'Function',
      summary: functionOperation
        ? functionOperation.summary(argument)
        : `Apply the ${functionName || 'function'} function to ${argument}.`,
      spoken,
    }
  }

  if (type === 'SymbolNode') {
    return {
      label: `Variable: ${node.name}`,
      category: 'Variable',
      summary: `Use the variable ${node.name}.`,
      spoken,
    }
  }
  if (type === 'ConstantNode') {
    return {
      label: `Number: ${spoken}`,
      category: 'Number',
      summary: `Use the number ${spoken}.`,
      spoken,
    }
  }
  if (type === 'ConditionalNode') {
    return {
      label: 'Conditional',
      category: 'Conditional',
      summary: 'Choose a value based on whether a condition is true.',
      spoken: 'a conditional value',
    }
  }
  if (type === 'ArrayNode') {
    return {
      label: 'List of Values',
      category: 'List',
      summary: 'Group these values into a list.',
      spoken,
    }
  }

  const label = type.replace(/Node$/, '').replace(/([a-z])([A-Z])/g, '$1 $2')
  return { label, category: label, summary: `Evaluate ${spoken}.`, spoken }
}

function adaptNode(node, path = 'expression') {
  if (!node || typeof node !== 'object') return []
  if (node.type === 'ParenthesisNode') {
    return adaptNode(node.content, path)
  }

  const adaptedChildren = []
  childNodes(node).forEach((child, index) => {
    adaptedChildren.push(...adaptNode(child, `${path}.${index + 1}`))
  })

  const description = describe(node, adaptedChildren)
  let text = ''
  let tex = ''
  try {
    text = node.toString()
    tex = node.toTex()
  } catch {
    text = description.spoken
  }

  return [
    {
      type: node.type,
      label: description.label,
      category: description.category,
      summary: description.summary,
      spoken: description.spoken,
      text,
      tex,
      start: null,
      end: null,
      path,
      children: adaptedChildren,
    },
  ]
}

export function parseMath(source) {
  if (typeof source !== 'string' || source.trim() === '') {
    return {
      nodesById: Object.create(null),
      rootId: null,
      items: [],
      tex: '',
      error: 'Enter a math expression to parse.',
    }
  }

  try {
    const root = parseMathExpression(source)
    const adaptedRoot = adaptNode(root)[0]
    const tree = indexTree(adaptedRoot)
    return {
      ...tree,
      items: Object.values(tree.nodesById),
      tex: adaptedRoot?.tex ?? '',
      error: '',
    }
  } catch (error) {
    return {
      nodesById: Object.create(null),
      rootId: null,
      items: [],
      tex: '',
      error: error instanceof Error ? error.message : 'Unable to parse this math expression.',
    }
  }
}
