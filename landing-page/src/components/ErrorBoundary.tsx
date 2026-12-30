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
        <div className="flex min-h-screen items-center justify-center bg-canvas p-5 text-ink">
          <div className="w-full max-w-md rounded-md border border-border bg-surface p-8 text-center">
            <svg className="mx-auto mb-4 h-8 w-8 text-ink-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <h2 className="mb-2 text-xl font-semibold">Une erreur est survenue</h2>
            <p className="mb-6 text-ink-muted">
              Le site a rencontré une erreur inattendue. Veuillez réessayer.
            </p>
            {this.state.error && (
              <p className="mb-6 rounded-md bg-canvas p-3 text-sm break-words text-ink-muted">
                {this.state.error.message}
              </p>
            )}
            <div className="space-y-3">
              <button
                onClick={this.handleReset}
                className="w-full rounded-md bg-accent px-4 py-2.5 font-medium text-on-accent transition-colors hover:bg-accent-hover"
              >
                Réessayer
              </button>
              <button
                onClick={() => { window.location.href = '/'; }}
                className="w-full rounded-md border border-border px-4 py-2.5 font-medium text-ink transition-colors hover:bg-canvas"
              >
                Retour à l'accueil
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
