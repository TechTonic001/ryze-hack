import { useState } from 'react'
import {
  Braces,
  ChevronDown,
  EyeOff,
  Plus,
  Settings2,
  Sigma,
  Volume2,
  VolumeX,
} from 'lucide-react'

function TopBar({
  mode,
  preset,
  presets,
  prefs,
  onPresetChange,
  onOpenCustom,
  onPrefsChange,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false)

  function togglePreference(key) {
    onPrefsChange({ [key]: !prefs[key] })
  }

  return (
    <header className="topbar">
      <a className="brand" href="/" aria-label="Ryze home">
        <span className="brand-mark">r</span>
        <span>ryze</span>
        <span className="brand-divider" />
        <span className="brand-product">AST navigator</span>
      </a>
      <div className="topbar-actions">
        <span className={`mode-pill ${mode}`}>
          {mode === 'code' ? <Braces size={14} /> : <Sigma size={15} />}
          {mode === 'code' ? 'Code' : 'Math'}
        </span>
        <label className="preset-select">
          <span className="sr-only">Choose a preset</span>
          <select
            value={preset.id}
            onChange={(event) => onPresetChange(event.target.value)}
          >
            {preset.id === 'custom' && (
              <option value="custom">Custom input</option>
            )}
            {presets.map((item) => (
              <option key={item.id} value={item.id} title={item.description}>
                {item.title ?? item.name}
              </option>
            ))}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>
        <button
          className="button button-secondary topbar-new-input"
          type="button"
          onClick={onOpenCustom}
        >
          <Plus size={15} />
          <span>Custom</span>
        </button>
        <div className="settings-wrap">
          <button
            className="icon-button"
            type="button"
            aria-label="Accessibility settings"
            aria-expanded={settingsOpen}
            aria-controls="accessibility-settings"
            onClick={() => setSettingsOpen((open) => !open)}
          >
            <Settings2 size={17} />
          </button>
          {settingsOpen && (
            <section
              className="settings-panel"
              id="accessibility-settings"
              aria-label="Accessibility options"
            >
              <div className="settings-heading">
                <strong>Accessibility</strong>
                <span>Saved on this device</span>
              </div>
              <label className="setting-row">
                <span className="setting-name">
                  <span>{prefs.speechMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}</span>
                  Speech
                </span>
                <input
                  type="checkbox"
                  checked={prefs.speechEnabled && !prefs.speechMuted}
                  onChange={() =>
                    onPrefsChange({
                      speechEnabled: !prefs.speechEnabled || prefs.speechMuted,
                      speechMuted: prefs.speechEnabled && !prefs.speechMuted,
                    })
                  }
                  aria-label="Enable speech"
                />
              </label>
              <label className="setting-row rate-setting">
                <span className="setting-name">Speech rate</span>
                <span className="range-value">{prefs.speechRate.toFixed(1)}×</span>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={prefs.speechRate}
                  onChange={(event) =>
                    onPrefsChange({ speechRate: Number(event.target.value) })
                  }
                  aria-label="Speech rate"
                />
              </label>
              <label className="setting-row">
                <span className="setting-name"><span><Volume2 size={15} /></span>Depth cues</span>
                <input
                  type="checkbox"
                  checked={prefs.depthAudioEnabled}
                  onChange={() => togglePreference('depthAudioEnabled')}
                  aria-label="Enable depth cues"
                />
              </label>
              <label className="setting-row">
                <span className="setting-name">High contrast</span>
                <input
                  type="checkbox"
                  checked={prefs.highContrast}
                  onChange={() => togglePreference('highContrast')}
                  aria-label="Enable high contrast"
                />
              </label>
              <label className="setting-row">
                <span className="setting-name">Calm / dyslexia spacing</span>
                <input
                  type="checkbox"
                  checked={prefs.dyslexiaSpacing}
                  onChange={() => togglePreference('dyslexiaSpacing')}
                  aria-label="Enable calm and dyslexia spacing"
                />
              </label>
              <label className="setting-row">
                <span className="setting-name"><span><EyeOff size={15} /></span>Blur content</span>
                <input
                  type="checkbox"
                  checked={prefs.blurContent}
                  onChange={() => togglePreference('blurContent')}
                  aria-label="Blur content for non-visual testing"
                />
              </label>
            </section>
          )}
        </div>
      </div>
    </header>
  )
}

export default TopBar
