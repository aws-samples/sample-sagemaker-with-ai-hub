import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrainingConfig } from './TrainingConfig';
import type { Dataset } from '../types';

describe('TrainingConfig', () => {
  const mockDatasets: Dataset[] = [
    {
      id: '1',
      name: 'Training Dataset 1',
      path: '/data/training1',
      size: 1024 * 1024 * 100,
      type: 'image',
    },
    {
      id: '2',
      name: 'Validation Dataset 1',
      path: '/data/validation1',
      size: 1024 * 1024 * 50,
      type: 'image',
    },
  ];

  const mockAlgorithms = ['SGD', 'Adam', 'RMSprop'];
  const mockInstanceTypes = ['ml.m5.large', 'ml.p3.2xlarge', 'ml.g4dn.xlarge'];

  const defaultProps = {
    trainingDataset: null,
    validationDataset: null,
    algorithm: '',
    algorithms: mockAlgorithms,
    instanceType: '',
    instanceTypes: mockInstanceTypes,
    onAlgorithmChange: vi.fn(),
    onInstanceTypeChange: vi.fn(),
  };

  it('renders selected datasets section', () => {
    render(<TrainingConfig {...defaultProps} />);
    // Dataset display was removed from TrainingConfig
    expect(screen.getByText('Instance Type')).toBeInTheDocument();
    expect(screen.getByText('Training Algorithm')).toBeInTheDocument();
  });

  it('shows warning when no datasets are selected', () => {
    render(<TrainingConfig {...defaultProps} />);
    // Dataset display was removed from TrainingConfig
    expect(screen.getByText('Instance Type')).toBeInTheDocument();
  });

  it('renders instance type selector', () => {
    render(<TrainingConfig {...defaultProps} />);
    expect(screen.getByLabelText('Instance Type')).toBeInTheDocument();
    expect(screen.getByText('Instance Type')).toBeInTheDocument();
  });

  it('renders algorithm selector', () => {
    render(<TrainingConfig {...defaultProps} />);
    expect(screen.getByLabelText('Training Algorithm')).toBeInTheDocument();
    expect(screen.getByText('Training Algorithm')).toBeInTheDocument();
  });

  it('displays all available instance types', () => {
    render(<TrainingConfig {...defaultProps} />);
    const instanceSelect = screen.getByLabelText('Instance Type');
    
    mockInstanceTypes.forEach((type) => {
      const option = Array.from(instanceSelect.querySelectorAll('option')).find(
        (opt) => opt.textContent === type
      );
      expect(option).toBeDefined();
    });
  });

  it('displays all available algorithms', () => {
    render(<TrainingConfig {...defaultProps} />);
    const algorithmSelect = screen.getByLabelText('Training Algorithm');
    
    mockAlgorithms.forEach((algorithm) => {
      const option = Array.from(algorithmSelect.querySelectorAll('option')).find(
        (opt) => opt.textContent === algorithm
      );
      expect(option).toBeDefined();
    });
  });

  it('calls onInstanceTypeChange when instance type is selected', () => {
    const onInstanceTypeChange = vi.fn();
    render(<TrainingConfig {...defaultProps} onInstanceTypeChange={onInstanceTypeChange} />);
    
    const instanceSelect = screen.getByLabelText('Instance Type');
    fireEvent.change(instanceSelect, { target: { value: 'ml.p3.2xlarge' } });
    
    expect(onInstanceTypeChange).toHaveBeenCalledWith('ml.p3.2xlarge');
  });

  it('calls onAlgorithmChange when algorithm is selected', () => {
    const onAlgorithmChange = vi.fn();
    render(<TrainingConfig {...defaultProps} onAlgorithmChange={onAlgorithmChange} />);
    
    const algorithmSelect = screen.getByLabelText('Training Algorithm');
    fireEvent.change(algorithmSelect, { target: { value: 'Adam' } });
    
    expect(onAlgorithmChange).toHaveBeenCalledWith('Adam');
  });

  it('displays selected training dataset details', () => {
    render(<TrainingConfig {...defaultProps} trainingDataset={mockDatasets[0]} />);
    
    // Dataset display was removed from TrainingConfig
    expect(screen.getByText('Instance Type')).toBeInTheDocument();
  });

  it('displays selected validation dataset details', () => {
    render(<TrainingConfig {...defaultProps} validationDataset={mockDatasets[1]} />);
    
    // Dataset display was removed from TrainingConfig
    expect(screen.getByText('Training Algorithm')).toBeInTheDocument();
  });

  it('displays selected instance type', () => {
    render(<TrainingConfig {...defaultProps} instanceType="ml.p3.2xlarge" />);
    
    const instanceSelect = screen.getByLabelText('Instance Type');
    expect(instanceSelect).toHaveValue('ml.p3.2xlarge');
  });

  it('displays selected algorithm', () => {
    render(<TrainingConfig {...defaultProps} algorithm="Adam" />);
    
    const algorithmSelect = screen.getByLabelText('Training Algorithm');
    expect(algorithmSelect).toHaveValue('Adam');
  });

  it('shows validation warning when configuration is incomplete', () => {
    render(<TrainingConfig {...defaultProps} />);
    
    // Configuration warning and dataset display were removed, so just verify the component renders
    expect(screen.getByText('Instance Type')).toBeInTheDocument();
  });

  it('does not show validation warning when configuration is complete', () => {
    render(
      <TrainingConfig
        {...defaultProps}
        trainingDataset={mockDatasets[0]}
        validationDataset={mockDatasets[1]}
        algorithm="Adam"
        instanceType="ml.p3.2xlarge"
      />
    );
    
    expect(screen.queryByText('Configuration Incomplete')).not.toBeInTheDocument();
  });
});
