import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Compile } from './Compile';
import { ModelProvider } from '../contexts/ModelContext';
import { WorkflowProvider } from '../contexts/WorkflowContext';
import { JobProvider } from '../contexts/JobContext';
import { compilationService } from '../services/compilationService';
import type { Model, Job } from '../types';

// Mock the compilation service
vi.mock('../services/compilationService', () => ({
  compilationService: {
    startCompilation: vi.fn(),
    getCompilationStatus: vi.fn(),
  },
}));

const mockModel: Model = {
  id: '1',
  name: 'Test Model',
  type: 'Image Classification',
  creator: 'Qualcomm',
};

const mockCompilationJob: Job = {
  id: 'compile-123',
  name: 'Model Compilation',
  status: 'running',
  createdAt: '2024-01-15T10:00:00Z',
  metadata: {
    modelId: '1',
    runtime: 'Qualcomm Neural Processing SDK',
    format: 'DLC',
  },
};

describe('Compile Page', () => {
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
        currentStep: 'compile',
        completedSteps: ['select-model', 'define-hyperparameters', 'discover-dataset', 'fine-tune', 'validation'],
      })
    );

    return render(
      <ModelProvider>
        <WorkflowProvider>
          <JobProvider>
            <Compile />
          </JobProvider>
        </WorkflowProvider>
      </ModelProvider>
    );
  };

  it('should render page title and description', () => {
    renderWithProviders();

    expect(screen.getByText('Compile Fine-Tuned Model')).toBeInTheDocument();
    expect(screen.getByText('Compile your model for target hardware')).toBeInTheDocument();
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

  it('should display Start Compilation button initially', () => {
    renderWithProviders();

    const compileButton = screen.getByRole('button', { name: /start compilation/i });
    expect(compileButton).toBeInTheDocument();
    expect(compileButton).not.toBeDisabled();
  });

  it('should call compilation service when Start Compilation button is clicked', async () => {
    vi.mocked(compilationService.startCompilation).mockResolvedValue(mockCompilationJob);
    renderWithProviders();

    const compileButton = screen.getByRole('button', { name: /start compilation/i });
    fireEvent.click(compileButton);

    await waitFor(() => {
      expect(compilationService.startCompilation).toHaveBeenCalledWith('1');
    });
  });

  it('should show loading state during compilation start', async () => {
    vi.mocked(compilationService.startCompilation).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockCompilationJob), 100))
    );
    renderWithProviders();

    const compileButton = screen.getByRole('button', { name: /start compilation/i });
    fireEvent.click(compileButton);

    expect(screen.getByText('Compiling...')).toBeInTheDocument();
  });

  it('should display job status after compilation starts', async () => {
    vi.mocked(compilationService.startCompilation).mockResolvedValue(mockCompilationJob);
    renderWithProviders();

    const compileButton = screen.getByRole('button', { name: /start compilation/i });
    fireEvent.click(compileButton);

    await waitFor(() => {
      expect(screen.getByText('Job:')).toBeInTheDocument();
      expect(screen.getByText('Model Compilation')).toBeInTheDocument();
    });
  });

  it('should show Next button after job is displayed', async () => {
    vi.mocked(compilationService.startCompilation).mockResolvedValue(mockCompilationJob);
    renderWithProviders();

    const compileButton = screen.getByRole('button', { name: /start compilation/i });
    fireEvent.click(compileButton);

    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).toBeInTheDocument();
    });
  });

  it('should disable Next button while compilation is running', async () => {
    vi.mocked(compilationService.startCompilation).mockResolvedValue(mockCompilationJob);
    renderWithProviders();

    const compileButton = screen.getByRole('button', { name: /start compilation/i });
    fireEvent.click(compileButton);

    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).toBeDisabled();
    });
  });

  it('should enable Next button when compilation completes', async () => {
    const completedJob: Job = {
      ...mockCompilationJob,
      status: 'completed',
      completedAt: '2024-01-15T10:05:00Z',
      resultUrl: '/results/compilation/compile-123/model.dlc',
    };

    vi.mocked(compilationService.startCompilation).mockResolvedValue(completedJob);
    renderWithProviders();

    const compileButton = screen.getByRole('button', { name: /start compilation/i });
    fireEvent.click(compileButton);

    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).not.toBeDisabled();
    });
  });

  it('should handle compilation errors', async () => {
    vi.mocked(compilationService.startCompilation).mockRejectedValue(
      new Error('Compilation failed')
    );
    renderWithProviders();

    const compileButton = screen.getByRole('button', { name: /start compilation/i });
    fireEvent.click(compileButton);

    await waitFor(() => {
      expect(screen.getByText('Compilation failed')).toBeInTheDocument();
    });
  });

  it('should display job metadata', async () => {
    // Create a completed job to see the metadata
    const completedJob = {
      ...mockCompilationJob,
      status: 'completed' as const,
      completedAt: new Date().toISOString(),
    };
    
    vi.mocked(compilationService.startCompilation).mockResolvedValue(completedJob);
    vi.mocked(compilationService.getCompilationStatus).mockResolvedValue(completedJob);
    
    renderWithProviders();

    const compileButton = screen.getByRole('button', { name: /start compilation/i });
    fireEvent.click(compileButton);

    // Wait for the job to be displayed and completed
    await waitFor(() => {
      expect(screen.getByText('Information')).toBeInTheDocument();
    }, { timeout: 5000 });
  });
});
