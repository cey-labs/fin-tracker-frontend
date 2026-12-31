import { Component, ReactNode } from 'react';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { CloudOff } from 'lucide-react';
import { errorMessage } from '../../api/errorMessage';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';

interface BoundaryProps {
  onRetry: () => void;
  children: ReactNode;
}

class Boundary extends Component<BoundaryProps, { error: unknown }> {
  state = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  retry = () => {
    this.props.onRetry();
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (!isAxiosError(error)) throw error; // a bug, not a failed request

    return (
      <div role="alert">
        <EmptyState
          icon={CloudOff}
          title="Couldn't load your data"
          description={errorMessage(error)}
          action={<Button onClick={this.retry}>Try again</Button>}
        />
      </div>
    );
  }
}

/** Shows an error in place of its children when their data can't be loaded, so that they never look empty. */
export function LoadErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => <Boundary onRetry={reset}>{children}</Boundary>}
    </QueryErrorResetBoundary>
  );
}
