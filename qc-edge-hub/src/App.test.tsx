import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

// Mock the dataset service
vi.mock('./services/datasetService', () => ({
  datasetService: {
    getDatasets: vi.fn().mockResolvedValue([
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
    ]),
    uploadDataset: vi.fn().mockResolvedValue({
      id: 'uploaded-1',
      name: 'test.zip',
      path: '/datasets/uploaded/test.zip',
      size: 1000000,
      type: 'application/zip',
    }),
  },
}));

// Mock ModelContext with a selected model
vi.mock('./contexts/ModelContext', async () => {
  const actual = await vi.importActual('./contexts/ModelContext');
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

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    // App now starts with Landing page - check for text that appears on landing
    expect(
      screen.getByText(/Amazon SageMaker to Edge Deployment Demo/i)
    ).toBeInTheDocument();
  });

  it('renders the horizontal navigation', () => {
    // Set workflow to a step that shows the navigation
    localStorage.setItem(
      'qc-edge-hub-workflow-state',
      JSON.stringify({ currentStep: 'select-model', completedSteps: [] })
    );
    
    render(<App />);
    expect(screen.getByText('Amazon SageMaker to Edge Deployment Demo')).toBeInTheDocument();
  });

  it('renders the SelectModel page by default', async () => {
    // Set workflow to select-model step
    localStorage.setItem(
      'qc-edge-hub-workflow-state',
      JSON.stringify({ currentStep: 'select-model', completedSteps: [] })
    );
    
    render(<App />);
    expect(
      screen.getByText('Choose an AI model to begin your deployment workflow')
    ).toBeInTheDocument();
    expect(screen.getByText('All')).toBeInTheDocument();
  });
});
