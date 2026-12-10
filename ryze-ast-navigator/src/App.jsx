import { useMemo, useState } from 'react'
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

function App() {
  const [presetId, setPresetId] = useState(presets[0].id)
  const [modalOpen, setModalOpen] = useState(false)
  const { prefs, updatePrefs } = useLocalPrefs()
  const preset = presets.find((item) => item.id === presetId) ?? presets[0]
  const customMode = prefs.customInput.active ? prefs.customInput.mode : null
  const mode = customMode ?? preset.mode
  const source = customMode ? prefs.customInput.source : preset.source
  const description = customMode
    ? 'Explore your own JavaScript or math expression.'
    : preset.description

  const analysis = useMemo(() => {
    try {
      return mode === 'code' ? parseCode(source) : parseMath(source)
    } catch (error) {
      return { items: [], error: error.message }
    }
  }, [mode, source])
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
        preset={customMode ? { id: 'custom', name: 'Custom input' } : preset}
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
          <h1>{customMode ? 'Custom input' : preset.title ?? 'Navigate ideas one layer at a time.'}</h1>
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
          onClose={() => setModalOpen(false)}
          onSubmit={submitCustomInput}
        />
      )}
    </main>
  )
}

export default App
