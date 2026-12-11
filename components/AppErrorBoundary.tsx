import React from 'react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends React.Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  declare props: Readonly<AppErrorBoundaryProps>;
  declare state: AppErrorBoundaryState;
  declare setState: (state: Partial<AppErrorBoundaryState>) => void;

  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering failure',
    };
  }

  componentDidUpdate(prevProps: AppErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[320px] flex items-center justify-center p-8">
          <div className="max-w-md w-full bg-slate-900 text-white rounded-none border border-amber-500/30 p-7 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-none bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z"
                />
              </svg>
            </div>
            <h3 className="text-base font-black uppercase tracking-wider mb-2">
              {this.props.fallbackTitle || 'View Interrupted'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-5">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={this.handleRetry}
              className="px-5 py-2.5 rounded-none bg-amber-500 hover:bg-amber-600 text-white text-xs font-black uppercase tracking-widest transition-colors"
            >
              Reload View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default AppErrorBoundary;
