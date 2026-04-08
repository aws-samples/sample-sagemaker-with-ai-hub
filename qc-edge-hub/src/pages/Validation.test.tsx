import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Validation } from './Validation';
import { ModelProvider } from '../contexts/ModelContext';
import { WorkflowProvider } from '../contexts/WorkflowContext';
import { JobProvider } from '../contexts/JobContext';
import { validationService } from '../services/validationService';
import type { Model, ValidationResult } from '../types';

// Mock the validation service
vi.mock('../services/validationService', () => ({
  validationService: {
    runValidation: vi.fn(),
  },
}));

const mockModel: Model = {
  id: '1',
  name: 'Test Model',
  type: 'Image Classification',
  creator: 'Qualcomm',
};

const mockValidationResult: ValidationResult = {
  classes: ['Cat', 'Dog', 'Bird'],
  metrics: [
    {
      className: 'Cat',
      precision: 0.92,
      recall: 0.89,
      f1Score: 0.905,
    },
    {
      className: 'Dog',
      precision: 0.88,
      recall: 0.91,
      f1Score: 0.895,
    },
    {
      className: 'Bird',
      precision: 0.85,
      recall: 0.83,
      f1Score: 0.84,
    },
  ],
  pretrainedMatrix: [
    [85, 10, 5],
    [12, 82, 6],
    [8, 7, 85],
  ],
  fineTunedMatrix: [
    [89, 7, 4],
    [9, 91, 0],
    [5, 4, 91],
  ],
  pretrainedAccuracy: 84.0,
  fineTunedAccuracy: 90.3,
};

describe('Validation Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  const renderWithProviders = (initialModel: Model | null = mockModel) => {
    // Set up initial contexts in localStorage
    if (initialModel) {
      localStorage.setItem(
        'qc-edge-hub-selected-model',
        JSON.stringify(initialModel)
      );
    }
    
    // Set workflow to validation step
    localStorage.setItem(
      'qc-edge-hub-workflow-state',
      JSON.stringify({ currentStep: 'validation', completedSteps: ['select-model', 'define-hyperparameters', 'discover-dataset', 'fine-tune'] })
    );

    const result = render(
      <ModelProvider>
        <JobProvider>
          <WorkflowProvider>
            <Validation />
          </WorkflowProvider>
        </JobProvider>
      </ModelProvider>
    );
    
    return result;
  };

  it('should render page title and description', () => {
    renderWithProviders();

    expect(screen.getByText('Validate Fine-Tuned Model')).toBeInTheDocument();
    expect(screen.getByText("Validate your model's performance and accuracy")).toBeInTheDocument();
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

  it('should display Validate button initially', () => {
    renderWithProviders();

    const validateButton = screen.getByRole('button', { name: /validate/i });
    expect(validateButton).toBeInTheDocument();
    expect(validateButton).not.toBeDisabled();
  });

  it('should call validation service when Validate button is clicked', async () => {
    vi.mocked(validationService.runValidation).mockResolvedValue(mockValidationResult);
    renderWithProviders();

    const validateButton = screen.getByRole('button', { name: /validate/i });
    fireEvent.click(validateButton);

    await waitFor(() => {
      expect(validationService.runValidation).toHaveBeenCalledWith('1');
    });
  });

  it('should show loading state during validation', async () => {
    vi.mocked(validationService.runValidation).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockValidationResult), 100))
    );
    renderWithProviders();

    const validateButton = screen.getByRole('button', { name: /validate/i });
    fireEvent.click(validateButton);

    expect(screen.getAllByText('Validating...').length).toBeGreaterThan(0);
    expect(screen.getByText('Running validation...')).toBeInTheDocument();
  });

  it('should display validation results after successful validation', async () => {
    vi.mocked(validationService.runValidation).mockResolvedValue(mockValidationResult);
    renderWithProviders();

    const validateButton = screen.getByRole('button', { name: /validate/i });
    fireEvent.click(validateButton);

    // Wait for staggered loading (model comparison, then confusion matrices, then metrics)
    await waitFor(() => {
      expect(screen.getByText('Pre-trained Model')).toBeInTheDocument();
    }, { timeout: 2000 });
    
    await waitFor(() => {
      expect(screen.getByText('Fine-tuned Model')).toBeInTheDocument();
    }, { timeout: 2000 });
    
    await waitFor(() => {
      expect(screen.getByText('Class-wise Performance Metrics')).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('should display confusion matrices with accuracy', async () => {
    vi.mocked(validationService.runValidation).mockResolvedValue(mockValidationResult);
    renderWithProviders();

    const validateButton = screen.getByRole('button', { name: /validate/i });
    fireEvent.click(validateButton);

    // Wait for confusion matrices to eventually appear (with staggered loading)
    await waitFor(() => {
      expect(screen.getByText('Pre-trained Model')).toBeInTheDocument();
      expect(screen.getByText('Fine-tuned Model')).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('should display class metrics table', async () => {
    vi.mocked(validationService.runValidation).mockResolvedValue(mockValidationResult);
    renderWithProviders();

    const validateButton = screen.getByRole('button', { name: /validate/i });
    fireEvent.click(validateButton);

    // Wait for metrics table to appear (after 1s delay)
    await waitFor(() => {
      expect(screen.getByText('Class-wise Performance Metrics')).toBeInTheDocument();
      expect(screen.getByText('Precision')).toBeInTheDocument();
      expect(screen.getByText('Recall')).toBeInTheDocument();
      expect(screen.getByText('F1-Score')).toBeInTheDocument();
      // Check that all classes appear (they appear multiple times in confusion matrices and table)
      expect(screen.getAllByText('Cat').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Dog').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Bird').length).toBeGreaterThan(0);
    }, { timeout: 2000 });
  });

  it('should show Next button after validation completes', async () => {
    vi.mocked(validationService.runValidation).mockResolvedValue(mockValidationResult);
    renderWithProviders();

    const validateButton = screen.getByRole('button', { name: /validate/i });
    fireEvent.click(validateButton);

    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).toBeInTheDocument();
    });
  });

  it('should handle validation errors', async () => {
    vi.mocked(validationService.runValidation).mockRejectedValue(
      new Error('Validation failed')
    );
    renderWithProviders();

    const validateButton = screen.getByRole('button', { name: /validate/i });
    fireEvent.click(validateButton);

    await waitFor(() => {
      expect(screen.getByText('Validation failed')).toBeInTheDocument();
    });
  });
});
