import { useState } from 'react'

export function useTreeNavigator(items) {
  const [selection, setSelection] = useState({ items, id: items[0]?.id ?? null })
  const selectedId = selection.items === items ? selection.id : items[0]?.id ?? null
  const activeIndex = items.findIndex((item) => item.id === selectedId)
  const activeItem = activeIndex >= 0 ? items[activeIndex] : items[0] ?? null

  function move(offset) {
    if (items.length === 0) return
    const currentIndex = Math.max(0, activeIndex)
    const nextIndex = (currentIndex + offset + items.length) % items.length
    setSelection({ items, id: items[nextIndex].id })
  }

  return {
    activeItem,
    activeIndex: activeIndex >= 0 ? activeIndex : 0,
    selectItem: (id) => setSelection({ items, id }),
    previous: () => move(-1),
    next: () => move(1),
  }
}
