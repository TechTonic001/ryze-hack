import { useEffect, useState } from 'react'

export function useTreeNavigator(items) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? null)
  const activeIndex = items.findIndex((item) => item.id === activeId)
  const activeItem = activeIndex >= 0 ? items[activeIndex] : items[0] ?? null

  useEffect(() => {
    if (!items.some((item) => item.id === activeId)) {
      setActiveId(items[0]?.id ?? null)
    }
  }, [activeId, items])

  function move(offset) {
    if (items.length === 0) return
    const currentIndex = Math.max(0, activeIndex)
    const nextIndex = (currentIndex + offset + items.length) % items.length
    setActiveId(items[nextIndex].id)
  }

  return {
    activeItem,
    activeIndex: activeIndex >= 0 ? activeIndex : 0,
    selectItem: setActiveId,
    previous: () => move(-1),
    next: () => move(1),
  }
}
