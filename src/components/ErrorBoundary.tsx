import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error',
    };
  }

  private handleReset = () => {
    try {
      localStorage.removeItem('duovoyage_saved_trips');
      localStorage.removeItem('duovoyage_packing');
    } catch {
      // ignore
    }
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface p-6 text-ink">
          <div className="max-w-md rounded-3xl border border-rose-200 bg-white p-6 text-center shadow-lg">
            <h1 className="font-editorial text-2xl font-bold text-ink">
              Something went off-route
            </h1>
            <p className="mt-2 text-xs text-muted">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-4 cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
            >
              Reset Saved Data & Reload View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
