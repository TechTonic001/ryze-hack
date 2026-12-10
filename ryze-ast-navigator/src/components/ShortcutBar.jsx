import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, AudioLines, Volume2, VolumeX } from 'lucide-react'

const shortcuts = [
  { keys: ['↓'], action: 'First child', name: 'ArrowDown' },
  { keys: ['↑'], action: 'Parent', name: 'ArrowUp' },
  { keys: ['←'], action: 'Previous sibling', name: 'ArrowLeft' },
  { keys: ['→'], action: 'Next sibling', name: 'ArrowRight' },
  { keys: ['Space'], action: 'Speak summary', name: 'Space' },
  { keys: ['Enter'], action: 'Speak snippet', name: 'Enter' },
  { keys: ['W'], action: 'Speak path', name: 'W' },
]

function ShortcutBar({
  activeIndex,
  itemCount,
  onPrevious,
  onNext,
  onSpeak,
  onDepthTone,
  speechEnabled,
  depthAudioEnabled,
  onToggleSpeech,
  onToggleDepthAudio,
}) {
  return (
    <footer className="shortcut-bar">
      <div className="shortcut-reference" aria-label="Keyboard shortcuts">
        <span className="shortcut-reference-title">KEYBOARD SHORTCUTS</span>
        <ul className="shortcut-list">
          {shortcuts.map((shortcut) => (
            <li key={shortcut.name} title={`${shortcut.name}: ${shortcut.action}`}>
              <span className="shortcut-keys">
                {shortcut.keys.map((key) => <kbd key={key}>{key}</kbd>)}
              </span>
              <span className="shortcut-action">{shortcut.action}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="shortcut-actions">
        <div className="navigation-controls">
          <button
            className="button button-secondary nav-button"
            type="button"
            onClick={onPrevious}
            disabled={!itemCount}
          >
            <ArrowLeft size={15} /> Previous
          </button>
          <span className="position-indicator" aria-live="polite">
            <strong>{itemCount ? String(activeIndex + 1).padStart(2, '0') : '00'}</strong>
            <span>/</span>
            {String(itemCount).padStart(2, '0')}
          </span>
          <button
            className="button button-secondary nav-button"
            type="button"
            onClick={onNext}
            disabled={!itemCount}
          >
            Next <ArrowRight size={15} />
          </button>
        </div>
        <div className="audio-controls">
          <button
            className={`audio-toggle ${speechEnabled ? 'is-on' : ''}`}
            type="button"
            onClick={onToggleSpeech}
            aria-pressed={speechEnabled}
            title={speechEnabled ? 'Turn off speech' : 'Turn on speech'}
          >
            {speechEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>Speech</span>
          </button>
          <button
            className={`audio-toggle ${depthAudioEnabled ? 'is-on' : ''}`}
            type="button"
            onClick={onToggleDepthAudio}
            aria-pressed={depthAudioEnabled}
            title={depthAudioEnabled ? 'Turn off depth tone' : 'Turn on depth tone'}
          >
            {depthAudioEnabled ? <AudioLines size={15} /> : <VolumeX size={15} />}
            <span>Depth tone</span>
          </button>
          <button
            className="button button-primary listen-button"
            type="button"
            onClick={onSpeak}
            disabled={!itemCount || !speechEnabled}
          >
            <Volume2 size={15} />
            Read summary
          </button>
          <button
            className="button button-secondary listen-button"
            type="button"
            onClick={onDepthTone}
            disabled={!itemCount || !depthAudioEnabled}
          >
            <AudioLines size={15} />
            Play tone
          </button>
        </div>
      </div>
    </footer>
  )
}

export default ShortcutBar
