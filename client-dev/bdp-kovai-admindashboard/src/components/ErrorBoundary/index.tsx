import React from "react";
import { Stack, Text, Button } from "@app/ui";

interface ErrorBoundaryProps {
  fallback?: React.ReactNode;
  children: React.ReactNode;
  onReset?: () => void; // optional
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error | null;
}

export class AppErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("AppErrorBoundary Caught:", error, info);
  }

  resetBoundary = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    const { hasError } = this.state;
    const { fallback, children } = this.props;

    if (hasError) {
      return fallback ?? <ErrorFallbackCommon onRetry={this.resetBoundary} />;
    }

    return children;
  }
}
interface FallbackProps {
  onRetry?: () => void;
}

export function ErrorFallbackPublic({ onRetry }: FallbackProps) {
  return (
    <Stack className="min-h-screen ">
      <Stack
        align="center"
        className="gap-4 p-8 bg-card rounded-lg shadow-card mx-auto max-w-lg mt-20"
      >
        <Text variant="h2" className="text-error">
          Something went wrong
        </Text>

        <Text variant="body" className="text-content-secondary">
          Please try refreshing the page.
        </Text>

        {onRetry && (
          <Button variant="primary" onClick={onRetry}>
            Refresh Page
          </Button>
        )}
      </Stack>
    </Stack>
  );
}

export function ErrorFallbackMain({ onRetry }: FallbackProps) {
  return (
    <Stack className="min-h-screen ">
      <Stack className="gap-2 p-8 rounded-lg bg-card shadow-card mx-auto max-w-lg mt-20">
        <Text variant="h2" className="text-error">
          Error
        </Text>

        <Text variant="body" className="text-content-secondary">
          There was a problem. Contact your administrator.
        </Text>

        {onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            Retry
          </Button>
        )}
      </Stack>
    </Stack>
  );
}

export function ErrorFallbackCommon({ onRetry }: FallbackProps) {
  return (
    <Stack className="min-h-screen ">
      <Stack className="gap-2 p-8 rounded-lg bg-card shadow-card mx-auto max-w-lg mt-20">
        <Text variant="h2" className="text-error">
          An unexpected error occurred
        </Text>

        <Text variant="body" className="text-content-secondary">
          Something went wrong while loading this section.
        </Text>

        {onRetry && (
          <Button variant="primary" onClick={onRetry}>
            Try Again
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
