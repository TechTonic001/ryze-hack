import { useState } from 'react'
import { X } from 'lucide-react'

function CustomInputModal({ isOpen, onClose, onSubmit }) {
  const [mode, setMode] = useState('code')
  const [value, setValue] = useState('')

  if (!isOpen) return null

  function handleSubmit(event) {
    event.preventDefault()
    if (!value.trim()) return
    onSubmit(value.trim(), mode)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        className="input-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">YOUR OWN EXAMPLE</p>
            <h2 id="modal-title">Add an input</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="input-mode">Input type</label>
          <select
            id="input-mode"
            className="field-control mode-select"
            value={mode}
            onChange={(event) => setMode(event.target.value)}
          >
            <option value="code">JavaScript code</option>
            <option value="math">Math expression</option>
          </select>
          <label className="field-label" htmlFor="custom-source">
            {mode === 'code' ? 'Paste JavaScript' : 'Enter a math expression'}
          </label>
          <textarea
            autoFocus
            id="custom-source"
            className="field-control input-textarea"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={mode === 'code' ? 'const answer = 42' : 'sqrt(x^2 + y^2)'}
            required
            rows={5}
          />
          <p className="field-hint">
            {mode === 'math'
              ? 'Use standard mathjs syntax, for example: sqrt(x^2 + y^2).'
              : 'JavaScript and JSX syntax are supported.'}
          </p>
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit">Explore input</button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default CustomInputModal
