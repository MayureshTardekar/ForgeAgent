import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          className="grid min-h-screen place-items-center gap-4 p-6 text-center"
          style={{
            background: 'var(--md-sys-color-surface)',
            color: 'var(--md-sys-color-on-surface)',
          }}
        >
          <span
            className="md-list-item__icon--danger grid h-16 w-16 place-items-center rounded-full"
            style={{
              background: 'var(--md-sys-color-error-container)',
              color: 'var(--md-sys-color-on-error-container)',
            }}
          >
            <md-icon style={{ fontSize: '2rem' }}>error</md-icon>
          </span>
          <h1 className="md-typescale-headline-small m-0">Something went wrong</h1>
          <p
            className="md-typescale-body-large m-0 max-w-md"
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
          >
            We apologize for the inconvenience. A critical error has occurred.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <md-outlined-button type="button" onClick={() => window.location.reload()}>
              Reload page
            </md-outlined-button>
            <md-filled-button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                window.location.href = '/';
              }}
            >
              Return home
            </md-filled-button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
