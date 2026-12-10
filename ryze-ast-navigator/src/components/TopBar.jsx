import { AudioLines, AudioOff, Braces, ChevronDown, Sigma } from 'lucide-react'

function TopBar({ mode, preset, presets, onPresetChange, onOpenCustom }) {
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
            disabled={preset.id === 'custom'}
          >
            {preset.id === 'custom' && (
              <option value="custom">Custom input</option>
            )}
            {presets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>
        <button
          className="icon-button custom-trigger"
          type="button"
          onClick={onOpenCustom}
          aria-label="Open custom input"
          title="Custom input"
        >
          <AudioLines size={17} />
          <span className="sr-only">Custom input</span>
        </button>
      </div>
    </header>
  )
}

export default TopBar
