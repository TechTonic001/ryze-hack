import { useCallback, useMemo, useState } from 'react'
import { Code2, FunctionSquare, Plus } from 'lucide-react'
import { parseCode } from './adapters/codeAdapter.js'
import { parseMath } from './adapters/mathAdapter.js'
import { presets } from './data/presets.js'
import { useLocalPrefs } from './hooks/useLocalPrefs.js'
import { useTreeNavigator } from './hooks/useTreeNavigator.js'
import CodeMathViewport from './components/CodeMathViewport.jsx'
import CustomInputModal from './components/CustomInputModal.jsx'
import ShortcutBar from './components/ShortcutBar.jsx'
import TopBar from './components/TopBar.jsx'

const EMPTY_ANALYSIS = {
  nodesById: Object.create(null),
  rootId: null,
  items: [],
  error: 'Unable to load this expression.',
}

function isTreeMap(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function App() {
  const defaultPreset = presets.find((item) => item?.id && item.source) ?? null
  const [presetId, setPresetId] = useState(defaultPreset?.id ?? '')
  const [modalOpen, setModalOpen] = useState(false)
  const { prefs, updatePrefs } = useLocalPrefs()
  const preset =
    presets.find((item) => item?.id === presetId && item.source) ??
    defaultPreset
  const customInput = prefs?.customInput ?? {}
  const customMode =
    customInput.active &&
    (customInput.mode === 'code' || customInput.mode === 'math')
      ? customInput.mode
      : null
  const mode = customMode ?? (preset?.mode === 'math' ? 'math' : 'code')
  const source = customMode
    ? typeof customInput.source === 'string'
      ? customInput.source
      : ''
    : preset?.source ?? ''
  const description = customMode
    ? 'Explore your own JavaScript or math expression.'
    : preset?.description ?? 'Explore JavaScript syntax and math expressions.'

  const analysis = useMemo(() => {
    try {
      const result =
        mode === 'code' ? parseCode(source) : parseMath(source)
      if (
        !result ||
        !Array.isArray(result.items) ||
        !isTreeMap(result.nodesById)
      ) {
        return EMPTY_ANALYSIS
      }
      if (result.error) {
        return {
          ...result,
          nodesById: Object.create(null),
          rootId: null,
          items: [],
        }
      }
      return result
    } catch {
      return EMPTY_ANALYSIS
    }
  }, [mode, source])
  const closeModal = useCallback(() => setModalOpen(false), [])
  const {
    activeItem,
    activeIndex,
    selectItem,
    previous,
    next,
    speakSummary,
    playActiveDepth,
  } = useTreeNavigator(analysis, prefs)

  function choosePreset(id) {
    setPresetId(id)
    updatePrefs({ customInput: { active: false } })
  }

  function submitCustomInput(value, inputMode) {
    updatePrefs({
      customInput: { source: value, mode: inputMode, active: true },
    })
    setModalOpen(false)
  }

  return (
    <main
      className={[
        'app-shell',
        prefs.highContrast && 'high-contrast',
        prefs.dyslexiaSpacing && 'dyslexia-spacing',
        prefs.blurContent && 'blur-content',
      ].filter(Boolean).join(' ')}
    >
      <TopBar
        mode={mode}
        preset={
          customMode
            ? { id: 'custom', title: 'Custom input', name: 'Custom input' }
            : preset ?? { id: 'empty', title: 'No preset', name: 'No preset' }
        }
        presets={presets}
        prefs={prefs}
        onPresetChange={choosePreset}
        onOpenCustom={() => setModalOpen(true)}
        onPrefsChange={updatePrefs}
      />

      <section className="intro">
        <div className="intro-icon" aria-hidden="true">
          {mode === 'code' ? <Code2 size={20} /> : <FunctionSquare size={20} />}
        </div>
        <div>
          <p className="eyebrow">STRUCTURE, MADE AUDIBLE</p>
          <h1>{customMode ? 'Custom input' : preset?.title ?? 'Ryze AST Navigator'}</h1>
          <p className="intro-copy">{description}</p>
        </div>
        <button className="button button-secondary add-button" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> New input
        </button>
      </section>

      <CodeMathViewport
        mode={mode}
        source={source}
        analysis={analysis}
        activeItem={activeItem}
        onSelectItem={selectItem}
      />

      <ShortcutBar
        activeIndex={activeIndex}
        itemCount={analysis.items.length}
        onPrevious={previous}
        onNext={next}
        onSpeak={speakSummary}
        onDepthTone={playActiveDepth}
        speechEnabled={prefs.speechEnabled && !prefs.speechMuted}
        depthAudioEnabled={prefs.depthAudioEnabled}
        onToggleSpeech={() =>
          updatePrefs({
            speechEnabled: !(prefs.speechEnabled && !prefs.speechMuted),
            speechMuted: prefs.speechEnabled && !prefs.speechMuted,
          })
        }
        onToggleDepthAudio={() =>
          updatePrefs({ depthAudioEnabled: !prefs.depthAudioEnabled })
        }
      />

      {modalOpen && (
        <CustomInputModal
          initialMode={prefs.customInput.mode ?? mode}
          initialValue={prefs.customInput.source}
          onClose={closeModal}
          onSubmit={submitCustomInput}
        />
      )}
    </main>
  )
}

export default App
