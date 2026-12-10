import { parse } from 'mathjs'

export function parseMath(source) {
  const root = parse(source)
  const items = []
  let nextId = 0

  function visit(node, parentId = null, depth = 0, path = 'expression') {
    const id = `math-${nextId++}`
    const label = node.name ? `${node.type}: ${node.name}` : node.type
    items.push({
      id,
      parentId,
      depth,
      label,
      text: node.toString(),
      tex: node.toTex(),
      start: null,
      end: null,
      path,
    })

    if (typeof node.forEach === 'function') {
      node.forEach((child, childPath) => {
        visit(child, id, depth + 1, childPath)
      })
    }
  }

  visit(root)
  return { items, tex: root.toTex(), error: '' }
}
