function isTreeNode(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function getChildren(node) {
  try {
    return Array.isArray(node.children)
      ? node.children.filter(isTreeNode)
      : []
  } catch {
    return []
  }
}

export function indexTree(root, source = '') {
  const nodesById = Object.create(null)
  if (!isTreeNode(root)) return { nodesById, rootId: null }

  const visited = new WeakSet()
  let nextId = 0

  function visit(node, id, parentId, depth, prevSiblingId, nextSiblingId) {
    if (!isTreeNode(node) || visited.has(node)) return
    visited.add(node)

    const children = getChildren(node).filter((child) => !visited.has(child))
    const childIds = children.map(() => `node-${nextId++}`)
    const start = Number.isInteger(node.start) && node.start >= 0 ? node.start : null
    const end =
      Number.isInteger(node.end) && node.end >= start ? node.end : null
    const text =
      typeof node.text === 'string'
        ? node.text
        : start !== null && end !== null && typeof source === 'string'
          ? source.slice(start, end).replace(/\s+/g, ' ').trim()
          : ''

    nodesById[id] = {
      ...node,
      id,
      label: typeof node.label === 'string' ? node.label : 'Unknown node',
      summary: typeof node.summary === 'string' ? node.summary : '',
      text,
      start,
      end,
      depth,
      parentId,
      childrenIds: childIds,
      prevSiblingId,
      nextSiblingId,
    }

    children.forEach((child, index) => {
      visit(
        child,
        childIds[index],
        id,
        depth + 1,
        index > 0 ? childIds[index - 1] : null,
        index < childIds.length - 1 ? childIds[index + 1] : null,
      )
    })
  }

  const rootId = 'node-0'
  nextId = 1
  visit(root, rootId, null, 0, null, null)
  return { nodesById, rootId: nodesById[rootId] ? rootId : null }
}
