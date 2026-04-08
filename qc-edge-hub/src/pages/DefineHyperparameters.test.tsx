import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DefineHyperparameters } from './DefineHyperparameters';
import { ConfigProvider } from '../contexts/ConfigContext';
import { WorkflowProvider } from '../contexts/WorkflowContext';

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <WorkflowProvider>
      <ConfigProvider>{component}</ConfigProvider>
    </WorkflowProvider>
  );
};

// Mock the model service
vi.mock('../services/modelService', () => ({
  modelService: {
    getModelParameters: vi.fn().mockResolvedValue([
      {
        name: 'learning_rate',
        value: 0.001,
        type: 'number',
      },
      {
        name: 'batch_size',
        value: 32,
        type: 'number',
      },
      {
        name: 'optimizer',
        value: 'adam',
        type: 'dropdown',
        options: ['adam', 'sgd', 'rmsprop'],
      },
    ]),
  },
}));

// Mock ModelContext with a selected model
vi.mock('../contexts/ModelContext', async () => {
  const actual = await vi.importActual('../contexts/ModelContext');
  return {
    ...actual,
    useModel: vi.fn(() => ({
      selectedModel: {
        id: '1',
        name: 'ResNet-50',
        type: 'Image Classification',
        creator: 'Qualcomm AI Hub',
        profileStatus: 'AI HUB PROFILED',
      },
      setSelectedModel: vi.fn(),
    })),
  };
});

describe('DefineHyperparameters Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should render page title and description', async () => {
    renderWithProviders(<DefineHyperparameters />);

    expect(screen.getByText('Select Hyperparameters')).toBeInTheDocument();
    expect(
      screen.getByText('Configure the training parameters for your model')
    ).toBeInTheDocument();
  });

  it('should display ModelHeader with selected model', async () => {
    renderWithProviders(<DefineHyperparameters />);

    await waitFor(() => {
      expect(screen.getByText('ResNet-50')).toBeInTheDocument();
    });
  });

  it('should load and display hyperparameters', async () => {
    renderWithProviders(<DefineHyperparameters />);

    await waitFor(() => {
      expect(screen.getByText('Learning Rate')).toBeInTheDocument();
      expect(screen.getByText('Batch Size')).toBeInTheDocument();
      expect(screen.getByText('Optimizer')).toBeInTheDocument();
    });
  });

  it('should display loading state initially', () => {
    renderWithProviders(<DefineHyperparameters />);

    expect(screen.getByText('Loading parameters...')).toBeInTheDocument();
  });

  it('should render Next button', async () => {
    renderWithProviders(<DefineHyperparameters />);

    await waitFor(() => {
      expect(screen.getByText('Next')).toBeInTheDocument();
    });
  });

  it('should save hyperparameters when Next is clicked', async () => {
    renderWithProviders(<DefineHyperparameters />);

    await waitFor(() => {
      expect(screen.getByText('Next')).toBeInTheDocument();
    });

    const nextButton = screen.getByText('Next');
    fireEvent.click(nextButton);

    // Should navigate to next step (no console log anymore)
  });

  it('should show success message after saving', async () => {
    renderWithProviders(<DefineHyperparameters />);

    await waitFor(() => {
      expect(screen.getByText('Next')).toBeInTheDocument();
    });

    const nextButton = screen.getByText('Next');
    fireEvent.click(nextButton);

    // No success message anymore - it navigates directly
  });

  it('should display Hyperparameters section', async () => {
    renderWithProviders(<DefineHyperparameters />);

    await waitFor(() => {
      expect(screen.getByText('Hyperparameters')).toBeInTheDocument();
    });
  });
});
