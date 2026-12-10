import { useMemo } from 'react'
import katex from 'katex'
import { AlertCircle, Braces, FunctionSquare, Layers3 } from 'lucide-react'

function getBreadcrumb(activeItem, nodesById, rootId) {
  if (!activeItem) return []
  const path = []
  const visited = new Set()
  let node = activeItem

  while (node && !visited.has(node.id)) {
    visited.add(node.id)
    path.unshift(node.label)
    if (!node.parentId || node.parentId === rootId) {
      if (node.parentId === rootId && nodesById[rootId]) {
        path.unshift(nodesById[rootId].label)
      }
      break
    }
    node = nodesById[node.parentId]
  }

  return path
}

function HighlightedSource({ source, start, end }) {
  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    end <= start ||
    end > source.length
  ) {
    return <code>{source || '(empty source)'}</code>
  }

  return (
    <code>
      {source.slice(0, start)}
      <mark className="source-highlight">{source.slice(start, end)}</mark>
      {source.slice(end)}
    </code>
  )
}

function CodeMathViewport({ mode, source, analysis, activeItem, onSelectItem }) {
  const formulaHtml = useMemo(() => {
    const tex =
      mode === 'math'
        ? activeItem?.tex ?? analysis.tex
        : ''
    if (!tex) return ''

    try {
      return katex.renderToString(tex, {
        displayMode: true,
        throwOnError: false,
        trust: false,
      })
    } catch {
      return ''
    }
  }, [activeItem, analysis.tex, mode])

  const breadcrumbs = getBreadcrumb(
    activeItem,
    analysis.nodesById ?? {},
    analysis.rootId,
  )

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
            <section className="detail-panel" aria-label="Selected node details">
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
                  {breadcrumbs.length > 0 && (
                    <nav className="breadcrumb" aria-label="Node hierarchy">
                      {breadcrumbs.map((label, index) => (
                        <span key={`${label}-${index}`}>
                          {index > 0 && <span className="breadcrumb-separator" aria-hidden="true">/</span>}
                          {label}
                        </span>
                      ))}
                    </nav>
                  )}
                  <div className="literal-snippet">
                    <span className="snippet-label">Literal snippet</span>
                    <pre className="selected-code">
                      <code>{activeItem.text || '(no source text)'}</code>
                    </pre>
                  </div>
                </>
              ) : (
                <p className="empty-state">No nodes to display.</p>
              )}
            </section>

            <section className="source-panel" aria-label={mode === 'code' ? 'Source code' : 'Rendered expression'}>
              <div className="panel-title">
                <span>{mode === 'code' ? 'Source' : 'Rendered expression'}</span>
                <span className="source-language">{mode === 'code' ? 'JAVASCRIPT' : 'KATEX'}</span>
              </div>
              {mode === 'math' && formulaHtml ? (
                <div
                  className="formula-display"
                  dangerouslySetInnerHTML={{ __html: formulaHtml }}
                />
              ) : mode === 'math' ? (
                <pre className="source-code"><code>{source}</code></pre>
              ) : (
                <pre className="source-code">
                  <HighlightedSource
                    source={source}
                    start={activeItem?.start}
                    end={activeItem?.end}
                  />
                </pre>
              )}
            </section>
          </div>
        </div>
      )}
    </section>
  )
}

export default CodeMathViewport
