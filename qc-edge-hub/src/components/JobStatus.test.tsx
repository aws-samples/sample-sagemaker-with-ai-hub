import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { JobStatus } from './JobStatus';
import type { Job } from '../types';

describe('JobStatus', () => {
  const mockJob: Job = {
    id: 'job-123',
    name: 'Test Compilation Job',
    status: 'running',
    createdAt: '2024-01-15T10:00:00Z',
    metadata: {
      runtime: 'ONNX',
      format: 'onnx',
    },
  };

  it('should render job name', () => {
    render(<JobStatus job={mockJob} />);
    expect(screen.getByText('Test Compilation Job')).toBeInTheDocument();
  });

  it('should render job status', () => {
    render(<JobStatus job={mockJob} />);
    expect(screen.getByText('Running')).toBeInTheDocument();
  });

  it('should render job ID when showMetadata is true', () => {
    render(<JobStatus job={mockJob} showMetadata={true} />);
    expect(screen.getByText('job-123')).toBeInTheDocument();
  });

  it('should not render job ID when showMetadata is false', () => {
    render(<JobStatus job={mockJob} showMetadata={false} />);
    expect(screen.queryByText('job-123')).not.toBeInTheDocument();
  });

  it('should render created timestamp', () => {
    render(<JobStatus job={mockJob} />);
    expect(screen.getByText('Started:')).toBeInTheDocument();
  });

  it('should render completed timestamp when job is completed', () => {
    const completedJob: Job = {
      ...mockJob,
      status: 'completed',
      completedAt: '2024-01-15T10:30:00Z',
    };
    render(<JobStatus job={completedJob} />);
    expect(screen.getByText('Completed:')).toBeInTheDocument();
  });

  it('should not render completed timestamp when job is not completed', () => {
    render(<JobStatus job={mockJob} />);
    expect(screen.queryByText('Completed:')).not.toBeInTheDocument();
  });

  it('should render result URL when available', () => {
    const jobWithResult: Job = {
      ...mockJob,
      resultUrl: 'https://example.com/result',
    };
    render(<JobStatus job={jobWithResult} />);
    const link = screen.getByText('View Result');
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', 'https://example.com/result');
  });

  it('should not render result URL when not available', () => {
    render(<JobStatus job={mockJob} />);
    expect(screen.queryByText('View Result')).not.toBeInTheDocument();
  });

  it('should render metadata when showMetadata is true', () => {
    render(<JobStatus job={mockJob} showMetadata={true} />);
    expect(screen.getByText('Additional Information:')).toBeInTheDocument();
    expect(screen.getByText('ONNX')).toBeInTheDocument();
    expect(screen.getByText('onnx')).toBeInTheDocument();
  });

  it('should not render metadata when showMetadata is false', () => {
    render(<JobStatus job={mockJob} showMetadata={false} />);
    expect(screen.queryByText('Additional Information:')).not.toBeInTheDocument();
  });

  it('should show progress indicator for running jobs', () => {
    render(<JobStatus job={mockJob} />);
    // Check that there's a progress bar with the orange background
    const progressBar = document.querySelector('.bg-orange-500');
    expect(progressBar).toBeInTheDocument();
    // Check for percentage display
    expect(screen.getByText(/\d+%/)).toBeInTheDocument();
  });

  it('should not show progress indicator for completed jobs', () => {
    const completedJob: Job = {
      ...mockJob,
      status: 'completed',
      completedAt: '2024-01-15T10:30:00Z',
    };
    render(<JobStatus job={completedJob} />);
    expect(document.querySelector('.animate-pulse')).not.toBeInTheDocument();
  });

  it('should display correct status color for completed jobs', () => {
    const completedJob: Job = {
      ...mockJob,
      status: 'completed',
      completedAt: '2024-01-15T10:30:00Z',
    };
    render(<JobStatus job={completedJob} />);
    const statusBadge = screen.getByText('Completed');
    expect(statusBadge).toHaveClass('text-green-400');
  });

  it('should display correct status color for failed jobs', () => {
    const failedJob: Job = {
      ...mockJob,
      status: 'failed',
    };
    render(<JobStatus job={failedJob} />);
    const statusBadge = screen.getByText('Failed');
    expect(statusBadge).toHaveClass('text-red-400');
  });

  it('should display correct status color for pending jobs', () => {
    const pendingJob: Job = {
      ...mockJob,
      status: 'pending',
    };
    render(<JobStatus job={pendingJob} />);
    const statusBadge = screen.getByText('Pending');
    expect(statusBadge).toHaveClass('text-yellow-400');
  });

  it('should handle job without metadata', () => {
    const jobWithoutMetadata: Job = {
      id: 'job-456',
      name: 'Simple Job',
      status: 'completed',
      createdAt: '2024-01-15T10:00:00Z',
      completedAt: '2024-01-15T10:30:00Z',
    };
    render(<JobStatus job={jobWithoutMetadata} showMetadata={true} />);
    expect(screen.queryByText('Additional Information:')).not.toBeInTheDocument();
  });
});
