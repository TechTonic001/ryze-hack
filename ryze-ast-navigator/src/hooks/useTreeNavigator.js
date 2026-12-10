import { useCallback, useEffect, useMemo, useState } from 'react'
import { depthSynth } from '../audio/depthSynth.js'
import { speak } from '../audio/speechEngine.js'

const EMPTY_NODES = Object.create(null)

function getNodeOrder(nodesById, rootId) {
  if (!nodesById || !rootId || !nodesById[rootId]) return []

  const order = []
  const visited = new Set()
  const visit = (id) => {
    if (!id || visited.has(id)) return
    const node = nodesById[id]
    if (!node) return
    visited.add(id)
    order.push(id)
    if (Array.isArray(node.childrenIds)) {
      node.childrenIds.forEach(visit)
    }
  }
  visit(rootId)
  return order
}

function isEditableTarget(target) {
  if (!target || typeof target.closest !== 'function') return false
  if (target.isContentEditable) return true
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]'))
}

export function useTreeNavigator(
  tree = {},
  prefs = {},
) {
  const nodesById = tree?.nodesById ?? EMPTY_NODES
  const rootId = nodesById[tree?.rootId] ? tree.rootId : null
  const [selection, setSelection] = useState({
    nodesById,
    rootId,
    id: rootId,
  })

  const activeNodeId =
    selection.nodesById === nodesById &&
    selection.rootId === rootId &&
    nodesById[selection.id]
      ? selection.id
      : rootId
  const activeNode = activeNodeId ? nodesById[activeNodeId] : null
  const nodeOrder = useMemo(
    () => getNodeOrder(nodesById, rootId),
    [nodesById, rootId],
  )
  const activeIndex = nodeOrder.indexOf(activeNodeId)

  const narrate = useCallback(
    (text) => {
      if (!text) return
      void speak(text, {
        speechRate: prefs.speechRate ?? 1,
        muted: prefs.speechMuted ?? false,
        enabled: prefs.speechEnabled ?? true,
      })
    },
    [prefs.speechEnabled, prefs.speechMuted, prefs.speechRate],
  )

  const selectNode = useCallback(
    (id) => {
      if (!id || !nodesById[id]) return
      setSelection({ nodesById, rootId, id })
      if (prefs.depthAudioEnabled ?? true) {
        void depthSynth.play(nodesById[id])
      }
    },
    [nodesById, prefs.depthAudioEnabled, rootId],
  )

  const moveInOrder = useCallback(
    (offset) => {
      if (nodeOrder.length === 0) return
      const currentIndex = activeIndex < 0 ? 0 : activeIndex
      const nextIndex =
        (currentIndex + offset + nodeOrder.length) % nodeOrder.length
      selectNode(nodeOrder[nextIndex])
    },
    [activeIndex, nodeOrder, selectNode],
  )

  const moveTo = useCallback(
    (id) => {
      if (id && nodesById[id]) selectNode(id)
    },
    [nodesById, selectNode],
  )

  const speakSummary = useCallback(() => {
    narrate(activeNode?.summary)
  }, [activeNode, narrate])

  const speakSnippet = useCallback(() => {
    narrate(activeNode?.text)
  }, [activeNode, narrate])

  const speakBreadcrumb = useCallback(() => {
    if (!activeNode) return
    const ancestors = []
    let node = activeNode.parentId ? nodesById[activeNode.parentId] : null
    const visited = new Set()
    while (node && !visited.has(node.id)) {
      visited.add(node.id)
      ancestors.push(node.label)
      node = node.parentId ? nodesById[node.parentId] : null
    }
    narrate(ancestors.length > 0 ? ancestors.join(', ') : activeNode.label)
  }, [activeNode, nodesById, narrate])

  const playActiveDepth = useCallback(() => {
    if (!activeNode || !(prefs.depthAudioEnabled ?? true)) return
    void depthSynth.play(activeNode)
  }, [activeNode, prefs.depthAudioEnabled])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    function handleKeyDown(event) {
      if (isEditableTarget(event.target) || event.altKey || event.ctrlKey || event.metaKey) {
        return
      }

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          moveTo(activeNode?.childrenIds?.[0])
          break
        case 'ArrowUp':
          event.preventDefault()
          moveTo(activeNode?.parentId)
          break
        case 'ArrowLeft':
          event.preventDefault()
          moveTo(activeNode?.prevSiblingId)
          break
        case 'ArrowRight':
          event.preventDefault()
          moveTo(activeNode?.nextSiblingId)
          break
        case ' ':
        case 'Space':
        case 'Spacebar':
          event.preventDefault()
          speakSummary()
          break
        case 'Enter':
          event.preventDefault()
          speakSnippet()
          break
        case 'w':
        case 'W':
          event.preventDefault()
          speakBreadcrumb()
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    activeNode,
    moveTo,
    speakBreadcrumb,
    speakSnippet,
    speakSummary,
  ])

  return {
    activeNodeId,
    activeNode,
    activeItem: activeNode,
    activeIndex: Math.max(0, activeIndex),
    selectNode,
    selectItem: selectNode,
    previous: () => moveInOrder(-1),
    next: () => moveInOrder(1),
    speakSummary,
    speakSnippet,
    speakBreadcrumb,
    playActiveDepth,
  }
}
