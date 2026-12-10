import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'katex/dist/katex.min.css'
import './index.css'
import App from './App.jsx'

class AppErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('The application failed to render.', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-shell app-error-fallback" role="alert">
          <p className="eyebrow">RYZE AST NAVIGATOR</p>
          <h1>Something went wrong.</h1>
          <p>
            The app could not render this view. Reload to restore the workspace.
          </p>
          <button
            className="button button-primary"
            type="button"
            onClick={() => window.location.reload()}
          >
            Reload app
          </button>
        </main>
      )
    }

    return this.props.children
  }
}

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Cannot start Ryze AST Navigator: #root element was not found.')
}

createRoot(rootElement).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)
