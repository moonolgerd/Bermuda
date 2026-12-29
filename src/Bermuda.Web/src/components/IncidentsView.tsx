import { Component, type ReactNode, Suspense, useEffect, useState } from 'react'
import { bermudaHost } from '../bridge'
import { IncidentsDashboard } from './IncidentsDashboard'
import styles from './IncidentsView.module.css'

/** The incidents dashboard with its loading and failed states. */
export function IncidentsView() {
  // Relay caches a failed query, so a retry needs a new fetchKey as well as a
  // fresh error boundary.
  const [attempt, setAttempt] = useState(0)

  return (
    <LoadErrorBoundary key={attempt} onRetry={() => setAttempt(n => n + 1)}>
      <Suspense fallback={<LoadingIncidents />}>
        <IncidentsDashboard fetchKey={attempt} />
      </Suspense>
    </LoadErrorBoundary>
  )
}

/** Shows taskbar progress for as long as it is on screen, whether loading then succeeds or fails. */
function LoadingIncidents() {
  useEffect(() => {
    if (!window.chrome?.webview) return
    void bermudaHost.window.setProgressState('indeterminate')
    return () => {
      void bermudaHost.window.setProgressState('none')
    }
  }, [])

  return <p>Loading incidents…</p>
}

interface LoadErrorBoundaryProps {
  children: ReactNode
  onRetry: () => void
}

class LoadErrorBoundary extends Component<LoadErrorBoundaryProps, { error: Error | null }> {
  state: { error: Error | null } = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className={styles.error} role="alert">
        <p>Couldn't load incidents. Check that the Bermuda API is running, then try again.</p>
        <p className={styles.detail}>{error.message}</p>
        <button type="button" onClick={this.props.onRetry}>
          Retry
        </button>
      </div>
    )
  }
}
