import React from 'react';
import { ServerErrorPage } from '../views/ErrorPages';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage?: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: undefined };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    // Log silently for debugging without breaking user recovery flow
    console.error('Unhandled application error:', error);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: undefined });
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: undefined });
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname || '/');
    }
    if (window.location.pathname !== '/' && window.location.pathname !== '/index.html') {
      window.location.href = '/';
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <ServerErrorPage
          errorMessage={this.state.errorMessage}
          onRetry={this.handleReset}
          onGoHome={this.handleGoHome}
        />
      );
    }

    return this.props.children;
  }
}
