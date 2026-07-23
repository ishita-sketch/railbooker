import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ErrorBanner from '../components/ErrorBanner';

describe('ErrorBanner', () => {
  it('renders the error message', () => {
    render(<ErrorBanner message="Something broke" />);
    expect(screen.getByText('Something broke')).toBeInTheDocument();
  });

  it('shows a retry button and calls onRetry when clicked', () => {
    const onRetry = vi.fn();
    render(<ErrorBanner message="Network error" onRetry={onRetry} />);

    fireEvent.click(screen.getByText('Retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('omits the retry button when onRetry is not provided', () => {
    render(<ErrorBanner message="Network error" />);
    expect(screen.queryByText('Retry')).not.toBeInTheDocument();
  });
});
