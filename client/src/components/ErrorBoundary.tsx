'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  level?: 'page' | 'section' | 'component';
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Generic Error Boundary component for catching React errors
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({
      error,
      errorInfo,
    });

    // Log to error reporting service (e.g., Sentry)
    console.error('ErrorBoundary caught an error:', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });

    // Call custom error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleReload = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Render appropriate fallback based on level
      if (this.props.level === 'page') {
        return <PageErrorFallback onReload={this.handleReload} />;
      }

      if (this.props.level === 'section') {
        return <SectionErrorFallback error={this.state.error} onReload={this.handleReload} />;
      }

      return <ComponentErrorFallback error={this.state.error} />;
    }

    return this.props.children;
  }
}

/**
 * Page-level error fallback
 */
function PageErrorFallback({ onReload }: { onReload: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="max-w-md w-full">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 mb-6">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>

          <h1 className="text-2xl font-bold text-white mb-2">
            Something went wrong
          </h1>

          <p className="text-slate-400 mb-6">
            We encountered an unexpected error. Please try refreshing the page.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={onReload}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Page
            </button>

            <Link
              href="/dashboard"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition-colors"
            >
              <Home className="w-4 h-4" />
              Go Home
            </Link>
          </div>

          <p className="mt-6 text-xs text-slate-600">
            If this problem persists, please contact support.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Section-level error fallback (for dashboard panels, sidebars, etc.)
 */
function SectionErrorFallback({
  error,
  onReload
}: {
  error: Error | null;
  onReload: () => void;
}) {
  return (
    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-red-400 mb-1">
            Section failed to load
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            {error?.message || 'An unexpected error occurred'}
          </p>
          <button
            onClick={onReload}
            className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Component-level error fallback (minimal, inline)
 */
function ComponentErrorFallback({ error }: { error: Error | null }) {
  return (
    <div className="text-red-400 text-sm p-2 bg-red-500/10 rounded border border-red-500/20">
      Error: {error?.message || 'Failed to render component'}
    </div>
  );
}

/**
 * Hook for manual error throwing with typed errors
 */
export function useErrorHandler() {
  const [error, setError] = React.useState<Error | null>(null);

  const handleError = React.useCallback((err: Error | string) => {
    const error = typeof err === 'string' ? new Error(err) : err;
    setError(error);
    throw error;
  }, []);

  const resetError = React.useCallback(() => {
    setError(null);
  }, []);

  return { handleError, error, resetError };
}

/**
 * Higher-order component for wrapping components with error boundary
 */
export function withErrorBoundary<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  fallback?: ReactNode
) {
  return function WithErrorBoundary(props: P) {
    return (
      <ErrorBoundary fallback={fallback}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    );
  };
}
