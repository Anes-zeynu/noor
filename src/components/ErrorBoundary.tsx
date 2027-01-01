import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Application error boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F4] dark:bg-[#101B17] p-6 text-center">
          <div className="max-w-md space-y-4">
            <h1 className="font-display text-3xl font-semibold text-[#064E3B] dark:text-[#D4AF37]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#566159] dark:text-[#A4B5AC]">
              Please refresh the page to continue using NOOR. Your locally saved bookmarks and Tasbih counts remain safe.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center rounded-lg bg-[#064E3B] px-5 py-2.5 text-sm font-medium text-[#FAF9F4] hover:bg-[#0B6B50] transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
