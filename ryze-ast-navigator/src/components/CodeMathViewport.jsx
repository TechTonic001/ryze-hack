import { useMemo } from 'react'
import katex from 'katex'
import { AlertCircle, Braces, FunctionSquare, Layers3 } from 'lucide-react'

function CodeMathViewport({ mode, source, analysis, activeItem, onSelectItem }) {
  const formulaHtml = useMemo(() => {
    if (mode !== 'math' || !activeItem?.tex) return ''
    return katex.renderToString(activeItem.tex, {
      displayMode: true,
      throwOnError: false,
      trust: false,
    })
  }, [activeItem, mode])

  return (
    <section className="workspace" aria-label="Expression navigator">
      <div className="workspace-heading">
        <div>
          <p className="eyebrow">WORKSPACE</p>
          <h2>{mode === 'code' ? 'Code structure' : 'Expression structure'}</h2>
        </div>
        <span className="node-count">
          <Layers3 size={14} />
          {analysis.items.length} {analysis.items.length === 1 ? 'node' : 'nodes'}
        </span>
      </div>

      {analysis.error ? (
        <div className="parse-error" role="alert">
          <AlertCircle size={18} />
          <div>
            <strong>Could not parse this input</strong>
            <p>{analysis.error}</p>
          </div>
        </div>
      ) : (
        <div className="workspace-grid">
          <aside className="tree-panel" aria-label="Syntax tree">
            <div className="panel-title">
              <span className="panel-title-icon">
                {mode === 'code' ? <Braces size={14} /> : <FunctionSquare size={14} />}
              </span>
              <span>Structure</span>
            </div>
            <ul className="tree-list">
              {analysis.items.map((item, index) => (
                <li key={item.id}>
                  <button
                    className={`tree-item ${activeItem?.id === item.id ? 'selected' : ''}`}
                    type="button"
                    style={{ '--depth': item.depth }}
                    onClick={() => onSelectItem(item.id)}
                    aria-current={activeItem?.id === item.id ? 'true' : undefined}
                  >
                    <span className="tree-node-dot" />
                    <span className="tree-item-label">{item.label}</span>
                    <span className="tree-item-index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="detail-column">
            <section className="detail-panel">
              <div className="panel-title">
                <span>Selected node</span>
                {activeItem && <span className="depth-label">Depth {activeItem.depth}</span>}
              </div>
              {activeItem ? (
                <>
                  <h3 className="selected-label">{activeItem.label}</h3>
                  {activeItem.summary && (
                    <p className="node-summary">{activeItem.summary}</p>
                  )}
                  {mode === 'math' && formulaHtml ? (
                    <div className="formula-display" dangerouslySetInnerHTML={{ __html: formulaHtml }} />
                  ) : (
                    <pre className="selected-code"><code>{activeItem.text || '(no source text)'}</code></pre>
                  )}
                  {activeItem.path && <p className="node-path">Path: {activeItem.path}</p>}
                </>
              ) : (
                <p className="empty-state">No nodes to display.</p>
              )}
            </section>

            <section className="source-panel">
              <div className="panel-title">
                <span>{mode === 'code' ? 'Source' : 'Expression'}</span>
                <span className="source-language">{mode === 'code' ? 'JAVASCRIPT' : 'MATHJS'}</span>
              </div>
              <pre className="source-code"><code>{source}</code></pre>
            </section>
          </div>
        </div>
      )}
    </section>
  )
}

export default CodeMathViewport
