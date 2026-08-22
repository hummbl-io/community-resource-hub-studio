import { Component, ErrorInfo, ReactNode } from 'react'

// ponytail: ErrorBoundary surfaces runtime errors instead of a blank white screen.
// Wrap the FindPage so we can see what's actually crashing.
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-red-50 text-red-900 p-6">
          <h1 className="text-xl font-bold mb-2">Something went wrong</h1>
          <pre className="text-sm bg-white p-4 rounded overflow-auto whitespace-pre-wrap">
            {this.state.error.message}
            {'\n\n'}
            {this.state.error.stack}
          </pre>
          <button
            onClick={() => { this.setState({ error: null }); window.location.href = '/find' }}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded text-sm"
          >
            Retry
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
