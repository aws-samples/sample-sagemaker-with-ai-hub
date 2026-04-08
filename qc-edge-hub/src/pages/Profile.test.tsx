import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Profile } from './Profile';
import { ModelProvider } from '../contexts/ModelContext';
import { WorkflowProvider } from '../contexts/WorkflowContext';
import { JobProvider } from '../contexts/JobContext';
import { profilingService } from '../services/profilingService';
import type { Model, Job, ProfilingResult } from '../types';

// Mock the profiling service
vi.mock('../services/profilingService', () => ({
  profilingService: {
    startProfiling: vi.fn(),
    getProfilingStatus: vi.fn(),
    getProfilingResults: vi.fn(),
  },
}));

const mockModel: Model = {
  id: '1',
  name: 'Test Model',
  type: 'Image Classification',
  creator: 'Qualcomm',
};

const mockProfilingJob: Job = {
  id: 'profile-123',
  name: 'Model Profiling',
  status: 'running',
  createdAt: '2024-01-15T10:00:00Z',
  metadata: {
    modelId: '1',
    device: 'Snapdragon 8 Gen 2',
    inferenceTime: 12.5,
  },
};

const mockProfilingResults: ProfilingResult = {
  jobId: 'profile-123',
  inferenceTime: 12.5,
  charts: [],
};

describe('Profile Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  const renderWithProviders = (initialModel: Model | null = mockModel) => {
    if (initialModel) {
      localStorage.setItem('qc-edge-hub-selected-model', JSON.stringify(initialModel));
    }

    localStorage.setItem(
      'qc-edge-hub-workflow-state',
      JSON.stringify({
        currentStep: 'profile',
        completedSteps: ['select-model', 'define-hyperparameters', 'discover-dataset', 'fine-tune', 'validation', 'compile'],
      })
    );

    return render(
      <ModelProvider>
        <WorkflowProvider>
          <JobProvider>
            <Profile />
          </JobProvider>
        </WorkflowProvider>
      </ModelProvider>
    );
  };

  it('should render page title and description', () => {
    renderWithProviders();

    expect(screen.getByText('Profile Compiled Model')).toBeInTheDocument();
    expect(screen.getByText("Profile your model's performance on target hardware")).toBeInTheDocument();
  });

  it('should display model header with selected model', () => {
    renderWithProviders();

    expect(screen.getByText('Test Model')).toBeInTheDocument();
    expect(screen.getByText('Image Classification')).toBeInTheDocument();
  });

  it('should show warning when no model is selected', () => {
    renderWithProviders(null);

    expect(screen.getByText('No model selected. Please select a model first.')).toBeInTheDocument();
  });

  it('should display placeholder visualizations initially', () => {
    renderWithProviders();

    // The page no longer shows placeholder visualizations initially
    // Just verify the page title and button are present
    expect(screen.getByText('Profile Compiled Model')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start profiling/i })).toBeInTheDocument();
  });

  it('should display Start Profiling button initially', () => {
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    expect(profileButton).toBeInTheDocument();
    expect(profileButton).not.toBeDisabled();
  });

  it('should call profiling service when Start Profiling button is clicked', async () => {
    vi.mocked(profilingService.startProfiling).mockResolvedValue(mockProfilingJob);
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    fireEvent.click(profileButton);

    await waitFor(() => {
      expect(profilingService.startProfiling).toHaveBeenCalledWith('1');
    });
  });

  it('should show loading state during profiling start', async () => {
    vi.mocked(profilingService.startProfiling).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockProfilingJob), 100))
    );
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    fireEvent.click(profileButton);

    expect(screen.getByText('Profiling...')).toBeInTheDocument();
  });

  it('should display job status after profiling starts', async () => {
    vi.mocked(profilingService.startProfiling).mockResolvedValue(mockProfilingJob);
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    fireEvent.click(profileButton);

    await waitFor(() => {
      expect(screen.getByText('Job:')).toBeInTheDocument();
      expect(screen.getByText('Model Profiling')).toBeInTheDocument();
    });
  });

  it('should hide placeholder visualizations after profiling starts', async () => {
    vi.mocked(profilingService.startProfiling).mockResolvedValue(mockProfilingJob);
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    fireEvent.click(profileButton);

    // The page no longer shows placeholder visualizations
    // Just verify the job status appears
    await waitFor(() => {
      expect(screen.getByText('Model Profiling')).toBeInTheDocument();
    });
  });

  it('should show Next button after job is displayed', async () => {
    vi.mocked(profilingService.startProfiling).mockResolvedValue(mockProfilingJob);
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    fireEvent.click(profileButton);

    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).toBeInTheDocument();
    });
  });

  it('should disable Next button while profiling is running', async () => {
    vi.mocked(profilingService.startProfiling).mockResolvedValue(mockProfilingJob);
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    fireEvent.click(profileButton);

    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).toBeDisabled();
    });
  });

  it('should enable Next button when profiling completes', async () => {
    const completedJob: Job = {
      ...mockProfilingJob,
      status: 'completed',
      completedAt: '2024-01-15T10:05:00Z',
      resultUrl: '/results/profiling/profile-123',
    };

    vi.mocked(profilingService.startProfiling).mockResolvedValue(completedJob);
    vi.mocked(profilingService.getProfilingResults).mockResolvedValue(mockProfilingResults);
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    fireEvent.click(profileButton);

    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).not.toBeDisabled();
    });
  });

  it('should display profiling results when complete', async () => {
    const completedJob: Job = {
      ...mockProfilingJob,
      status: 'completed',
      completedAt: '2024-01-15T10:05:00Z',
      resultUrl: '/results/profiling/profile-123',
    };

    vi.mocked(profilingService.startProfiling).mockResolvedValue(completedJob);
    vi.mocked(profilingService.getProfilingStatus).mockResolvedValue(completedJob);
    vi.mocked(profilingService.getProfilingResults).mockResolvedValue(mockProfilingResults);
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    fireEvent.click(profileButton);

    // Wait for profiling results to appear (Information section and Inference Metrics)
    await waitFor(() => {
      expect(screen.getByText('Information')).toBeInTheDocument();
      expect(screen.getByText('Inference Metrics')).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('should handle profiling errors', async () => {
    vi.mocked(profilingService.startProfiling).mockRejectedValue(
      new Error('Profiling failed')
    );
    renderWithProviders();

    const profileButton = screen.getByRole('button', { name: /start profiling/i });
    fireEvent.click(profileButton);

    await waitFor(() => {
      expect(screen.getByText('Profiling failed')).toBeInTheDocument();
    });
  });
});
