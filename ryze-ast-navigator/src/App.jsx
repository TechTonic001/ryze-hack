import { useMemo, useState } from 'react'
import { Code2, FunctionSquare, Plus } from 'lucide-react'
import { parseCode } from './adapters/codeAdapter.js'
import { parseMath } from './adapters/mathAdapter.js'
import { depthSynth } from './audio/depthSynth.js'
import { speak } from './audio/speechEngine.js'
import { presets } from './data/presets.js'
import { useLocalPrefs } from './hooks/useLocalPrefs.js'
import { useTreeNavigator } from './hooks/useTreeNavigator.js'
import CodeMathViewport from './components/CodeMathViewport.jsx'
import CustomInputModal from './components/CustomInputModal.jsx'
import ShortcutBar from './components/ShortcutBar.jsx'
import TopBar from './components/TopBar.jsx'

function App() {
  const [presetId, setPresetId] = useState(presets[0].id)
  const [customSource, setCustomSource] = useState('')
  const [customMode, setCustomMode] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [audioError, setAudioError] = useState('')
  const { prefs, updatePrefs } = useLocalPrefs()
  const preset = presets.find((item) => item.id === presetId) ?? presets[0]
  const mode = customMode ?? preset.mode
  const source = customMode ? customSource : preset.source

  const analysis = useMemo(() => {
    try {
      return mode === 'code' ? parseCode(source) : parseMath(source)
    } catch (error) {
      return { items: [], error: error.message }
    }
  }, [mode, source])
  const { activeItem, activeIndex, selectItem, previous, next } =
    useTreeNavigator(analysis.items)

  function choosePreset(id) {
    setPresetId(id)
    setCustomMode(null)
    setAudioError('')
  }

  function submitCustomInput(value, inputMode) {
    setCustomSource(value)
    setCustomMode(inputMode)
    setModalOpen(false)
    setAudioError('')
  }

  async function handleSpeak() {
    if (!activeItem) return
    setAudioError('')
    try {
      await speak(activeItem.spoken ?? activeItem.summary ?? activeItem.label, {
        speechRate: prefs.speechRate ?? 1,
        muted: prefs.speechMuted ?? false,
        enabled: prefs.speechEnabled,
      })
    } catch (error) {
      setAudioError(error.message)
    }
  }

  async function handleDepthTone() {
    if (!activeItem) return
    setAudioError('')
    try {
      await depthSynth.play(activeItem)
    } catch (error) {
      setAudioError(error.message)
    }
  }

  return (
    <main className="app-shell">
      <TopBar
        mode={mode}
        preset={customMode ? { id: 'custom', name: 'Custom input' } : preset}
        presets={presets}
        onPresetChange={choosePreset}
        onOpenCustom={() => setModalOpen(true)}
      />

      <section className="intro">
        <div className="intro-icon" aria-hidden="true">
          {mode === 'code' ? <Code2 size={20} /> : <FunctionSquare size={20} />}
        </div>
        <div>
          <p className="eyebrow">STRUCTURE, MADE AUDIBLE</p>
          <h1>Navigate ideas one layer at a time.</h1>
          <p className="intro-copy">
            Explore syntax trees and mathematical expressions with visual and
            optional audio cues.
          </p>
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

      {audioError && <p className="status-error" role="status">{audioError}</p>}

      <ShortcutBar
        activeIndex={activeIndex}
        itemCount={analysis.items.length}
        onPrevious={previous}
        onNext={next}
        onSpeak={handleSpeak}
        onDepthTone={handleDepthTone}
        speechEnabled={prefs.speechEnabled}
        depthAudioEnabled={prefs.depthAudioEnabled}
        onToggleSpeech={() =>
          updatePrefs({ speechEnabled: !prefs.speechEnabled })
        }
        onToggleDepthAudio={() =>
          updatePrefs({ depthAudioEnabled: !prefs.depthAudioEnabled })
        }
      />

      <CustomInputModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={submitCustomInput}
      />
    </main>
  )
}

export default App
