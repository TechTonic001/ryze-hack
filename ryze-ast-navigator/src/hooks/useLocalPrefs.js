import { useCallback, useEffect, useState } from 'react'

const storageKey = 'ryze-ast-navigator:prefs:v1'
const legacyStorageKey = 'ryze-ast-navigator-prefs'

export const defaultPrefs = {
  speechEnabled: true,
  depthAudioEnabled: true,
  speechMuted: false,
  speechRate: 1,
  highContrast: false,
  dyslexiaSpacing: false,
  blurContent: false,
  customInput: {
    source: '',
    mode: null,
    active: false,
  },
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function normalizePrefs(value) {
  if (!isRecord(value)) return defaultPrefs

  const customInput = isRecord(value.customInput) ? value.customInput : {}
  const speechRate = value.speechRate

  return {
    speechEnabled:
      typeof value.speechEnabled === 'boolean'
        ? value.speechEnabled
        : defaultPrefs.speechEnabled,
    depthAudioEnabled:
      typeof value.depthAudioEnabled === 'boolean'
        ? value.depthAudioEnabled
        : defaultPrefs.depthAudioEnabled,
    speechMuted:
      typeof value.speechMuted === 'boolean'
        ? value.speechMuted
        : defaultPrefs.speechMuted,
    highContrast:
      typeof value.highContrast === 'boolean'
        ? value.highContrast
        : defaultPrefs.highContrast,
    dyslexiaSpacing:
      typeof value.dyslexiaSpacing === 'boolean'
        ? value.dyslexiaSpacing
        : defaultPrefs.dyslexiaSpacing,
    blurContent:
      typeof value.blurContent === 'boolean'
        ? value.blurContent
        : defaultPrefs.blurContent,
    speechRate:
      typeof speechRate === 'number' && Number.isFinite(speechRate)
        ? Math.min(2, Math.max(0.5, speechRate))
        : defaultPrefs.speechRate,
    customInput: {
      source:
        typeof customInput.source === 'string'
          ? customInput.source
          : defaultPrefs.customInput.source,
      mode:
        customInput.mode === 'code' || customInput.mode === 'math'
          ? customInput.mode
          : defaultPrefs.customInput.mode,
      active:
        typeof customInput.active === 'boolean'
          ? customInput.active
          : defaultPrefs.customInput.active,
    },
  }
}

function readPrefs() {
  try {
    if (typeof window === 'undefined') return defaultPrefs
    const storage = window.localStorage
    const currentValue = storage.getItem(storageKey)
    if (currentValue !== null) {
      return normalizePrefs(JSON.parse(currentValue))
    }

    const legacyValue = storage.getItem(legacyStorageKey)
    return legacyValue === null
      ? defaultPrefs
      : normalizePrefs(JSON.parse(legacyValue))
  } catch {
    return defaultPrefs
  }
}

export function useLocalPrefs() {
  const [prefs, setPrefs] = useState(readPrefs)

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return
      window.localStorage.setItem(storageKey, JSON.stringify(prefs))
    } catch {
      // Preferences remain usable for the current session when storage is blocked.
    }
  }, [prefs])

  const updatePrefs = useCallback((updates) => {
    if (!isRecord(updates)) return
    setPrefs((current) =>
      normalizePrefs({
        ...current,
        ...updates,
        customInput: isRecord(updates.customInput)
          ? { ...current.customInput, ...updates.customInput }
          : current.customInput,
      }),
    )
  }, [])

  return { prefs, updatePrefs }
}
