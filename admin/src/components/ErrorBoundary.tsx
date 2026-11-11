import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
          <div role="alert" className="w-full max-w-md rounded-md border border-border bg-surface p-8">
            <h2 className="mb-2 flex items-center gap-2 text-xl font-semibold text-ink">
              <svg className="h-5 w-5 shrink-0 text-danger" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" /><path d="M12 8v4" /><path d="M12 16h.01" />
              </svg>
              Une erreur est survenue
            </h2>
            <p className="mb-6 text-sm text-ink-muted">
              L'application a rencontré une erreur inattendue. Veuillez réessayer.
            </p>
            {this.state.error && (
              <p className="mb-6 rounded-md bg-canvas p-3 text-sm break-words text-ink-muted">
                {this.state.error.message}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={this.handleReset}
                className="inline-flex items-center justify-center rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover"
              >
                Réessayer
              </button>
              <button
                onClick={() => { window.location.href = '/dashboard'; }}
                className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-canvas"
              >
                Retour au tableau de bord
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
