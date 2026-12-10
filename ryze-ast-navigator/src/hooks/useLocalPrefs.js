import { useEffect, useState } from 'react'

const storageKey = 'ryze-ast-navigator-prefs'
const defaults = { speechEnabled: true, depthAudioEnabled: true }

function readPrefs() {
  try {
    const saved = window.localStorage.getItem(storageKey)
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults
  } catch (error) {
    console.error('Unable to read local preferences.', error)
    return defaults
  }
}

export function useLocalPrefs() {
  const [prefs, setPrefs] = useState(readPrefs)

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(prefs))
    } catch (error) {
      console.error('Unable to save local preferences.', error)
    }
  }, [prefs])

  return {
    prefs,
    updatePrefs: (updates) => setPrefs((current) => ({ ...current, ...updates })),
  }
}
