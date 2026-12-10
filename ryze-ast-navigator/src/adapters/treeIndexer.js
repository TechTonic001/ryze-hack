const ignoredKeys = new Set([
  'comments',
  'leadingComments',
  'innerComments',
  'trailingComments',
  'tokens',
  'errors',
  'loc',
  'extra',
])

function describeNode(node) {
  const name = node.id?.name ?? node.key?.name ?? node.name
  return name ? `${node.type}: ${name}` : node.type
}

export function indexTree(root, source) {
  const items = []

  function visit(node, parentId = null, depth = 0) {
    if (!node || typeof node.type !== 'string') return

    const id = `code-${items.length}`
    const start = Number.isInteger(node.start) ? node.start : null
    const end = Number.isInteger(node.end) ? node.end : null
    const text =
      start !== null && end !== null
        ? source.slice(start, end).replace(/\s+/g, ' ').trim()
        : ''

    items.push({
      id,
      parentId,
      depth,
      label: describeNode(node),
      text,
      start,
      end,
    })

    for (const [key, value] of Object.entries(node)) {
      if (ignoredKeys.has(key)) continue
      if (Array.isArray(value)) {
        value.forEach((child) => visit(child, id, depth + 1))
      } else if (value && typeof value === 'object') {
        visit(value, id, depth + 1)
      }
    }
  }

  visit(root)
  return items
}
