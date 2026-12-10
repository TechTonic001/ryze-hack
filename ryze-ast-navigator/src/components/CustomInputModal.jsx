import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { parseCode } from '../adapters/codeAdapter.js'
import { parseMath } from '../adapters/mathAdapter.js'

function CustomInputModal({
  isOpen,
  initialMode = 'code',
  initialValue = '',
  onClose,
  onSubmit,
}) {
  const [mode, setMode] = useState(initialMode)
  const [value, setValue] = useState(initialValue)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setMode(initialMode)
    setValue(initialValue)
    setError('')
  }, [initialMode, initialValue, isOpen])

  if (!isOpen) return null

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedValue = value.trim()
    if (!trimmedValue) {
      setError('Enter an expression before exploring it.')
      return
    }

    try {
      const result =
        mode === 'code' ? parseCode(trimmedValue) : parseMath(trimmedValue)
      if (result.error) {
        setError(result.error)
        return
      }
      onSubmit(trimmedValue, mode)
      setError('')
    } catch (validationError) {
      setError(
        validationError instanceof Error
          ? validationError.message
          : 'This input could not be parsed. Check the syntax and try again.',
      )
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="input-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="input-guidance"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">YOUR OWN EXAMPLE</p>
            <h2 id="modal-title">Add an input</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <label className="field-label" htmlFor="input-mode">Input type</label>
          <select
            id="input-mode"
            className="field-control mode-select"
            value={mode}
            onChange={(event) => {
              setMode(event.target.value)
              setError('')
            }}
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
            onChange={(event) => {
              setValue(event.target.value)
              setError('')
            }}
            placeholder={mode === 'code' ? 'const answer = 42' : 'sqrt(x^2 + y^2)'}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'input-error' : 'input-guidance'}
            rows={5}
          />
          <p className="field-hint" id="input-guidance">
            {mode === 'math'
              ? 'Use standard mathjs syntax, for example: sqrt(x^2 + y^2).'
              : 'JavaScript and JSX syntax are supported.'}
          </p>
          {error && <p className="field-error" id="input-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              Explore input
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default CustomInputModal
