import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FineTune } from './FineTune';
import { ModelProvider } from '../contexts/ModelContext';
import { ConfigProvider } from '../contexts/ConfigContext';
import { JobProvider } from '../contexts/JobContext';
import { WorkflowProvider } from '../contexts/WorkflowContext';

// Mock services
vi.mock('../services/datasetService', () => ({
  datasetService: {
    getDatasets: vi.fn(),
  },
}));

vi.mock('../services/trainingService', () => ({
  trainingService: {
    startTraining: vi.fn(),
    getTrainingStatus: vi.fn(),
  },
}));

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ModelProvider>
      <ConfigProvider>
        <JobProvider>
          <WorkflowProvider>{ui}</WorkflowProvider>
        </JobProvider>
      </ConfigProvider>
    </ModelProvider>
  );
}

describe('FineTune', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows warning when no model is selected', () => {
    renderWithProviders(<FineTune />);

    expect(screen.getByText('No model selected. Please select a model first.')).toBeInTheDocument();
  });

  it('renders warning message in a yellow alert box', () => {
    renderWithProviders(<FineTune />);

    const warningBox = screen.getByText('No model selected. Please select a model first.')
      .parentElement;
    expect(warningBox).toHaveClass('bg-yellow-900/20');
    expect(warningBox).toHaveClass('border-yellow-700');
  });
});
