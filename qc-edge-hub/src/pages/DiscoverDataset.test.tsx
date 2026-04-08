import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DiscoverDataset } from './DiscoverDataset';
import { ModelProvider } from '../contexts/ModelContext';
import { ConfigProvider } from '../contexts/ConfigContext';
import { WorkflowProvider } from '../contexts/WorkflowContext';
import type { Dataset } from '../types';

// Mock the dataset service
const mockDatasets: Dataset[] = [
  {
    id: '1',
    name: 'tf_flowers',
    path: '/datasets/tf_flowers',
    size: 218000000,
    type: 'image',
  },
  {
    id: '2',
    name: 'bitext-customer-support',
    path: '/datasets/bitext-customer-support',
    size: 45000000,
    type: 'text',
  },
];

const mockUploadDataset = vi.fn();
const mockGetDatasets = vi.fn();

vi.mock('../services/datasetService', () => ({
  datasetService: {
    getDatasets: () => mockGetDatasets(),
    uploadDataset: (file: File) => mockUploadDataset(file),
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

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <ModelProvider>
      <WorkflowProvider>
        <ConfigProvider>{component}</ConfigProvider>
      </WorkflowProvider>
    </ModelProvider>
  );
};

describe('DiscoverDataset Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetDatasets.mockResolvedValue(mockDatasets);
    mockUploadDataset.mockResolvedValue({
      id: 'uploaded-1',
      name: 'test.zip',
      path: '/datasets/uploaded/test.zip',
      size: 1000000,
      type: 'application/zip',
    });
  });

  it('should render page title and description', () => {
    renderWithProviders(<DiscoverDataset />);
    expect(screen.getByText('Select Dataset (train & validation)')).toBeInTheDocument();
    expect(
      screen.getByText('Select a dataset pair or upload separate training and validation datasets')
    ).toBeInTheDocument();
  });

  it('should display model header with selected model', () => {
    renderWithProviders(<DiscoverDataset />);
    expect(screen.getByText('ResNet-50')).toBeInTheDocument();
    expect(screen.getByText('Image Classification')).toBeInTheDocument();
  });

  it('should display loading state initially', () => {
    renderWithProviders(<DiscoverDataset />);
    expect(screen.getByText('Loading datasets...')).toBeInTheDocument();
  });

  it('should display upload areas for training and validation datasets', async () => {
    renderWithProviders(<DiscoverDataset />);

    await waitFor(() => {
      expect(mockGetDatasets).toHaveBeenCalled();
    });

    expect(screen.getByText('Training Dataset')).toBeInTheDocument();
    expect(screen.getByText('Validation Dataset')).toBeInTheDocument();
    expect(screen.getByLabelText(/Upload training data/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Upload validation data/)).toBeInTheDocument();
  });

  it('should disable Next button when datasets are not selected', async () => {
    renderWithProviders(<DiscoverDataset />);

    // Wait for datasets to load
    await waitFor(() => {
      expect(mockGetDatasets).toHaveBeenCalled();
    });

    const nextButton = screen.getByRole('button', { name: /next/i });
    expect(nextButton).toBeDisabled();
  });

  it('should handle file upload for training dataset', async () => {
    renderWithProviders(<DiscoverDataset />);

    // Wait for datasets to load
    await waitFor(() => {
      expect(mockGetDatasets).toHaveBeenCalled();
    });

    const file = new File(['content'], 'test.zip', { type: 'application/zip' });
    const input = screen.getByLabelText(/Upload training data/);

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockUploadDataset).toHaveBeenCalledWith(file);
    });
  });

  it('should display error message when dataset loading fails', async () => {
    mockGetDatasets.mockRejectedValue(new Error('Network error'));

    renderWithProviders(<DiscoverDataset />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });
});
