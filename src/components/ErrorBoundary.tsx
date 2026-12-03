import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F3] text-[#1E2420] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#F1ECE1] border border-[#E5DEC9] rounded-2xl p-8">
            <h1 className="font-serif text-2xl font-semibold text-[#1C3A2B] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#56635A] leading-relaxed mb-6">
              We encountered an issue loading this section. Please reload the page or return home.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 rounded-lg border border-[#D4CCB8] text-[#1E2420] text-sm font-medium hover:bg-[#EAE3D3] transition-colors"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
