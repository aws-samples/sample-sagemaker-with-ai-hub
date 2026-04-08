import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HyperparameterForm } from './HyperparameterForm';
import type { Parameter } from '../types';

describe('HyperparameterForm', () => {
  const mockParameters: Parameter[] = [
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
    {
      name: 'model_name',
      value: 'my-model',
      type: 'text',
    },
  ];

  it('should render all parameter fields', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    expect(screen.getByText('Learning Rate')).toBeInTheDocument();
    expect(screen.getByText('Batch Size')).toBeInTheDocument();
    expect(screen.getByText('Optimizer')).toBeInTheDocument();
    expect(screen.getByText('Model Name')).toBeInTheDocument();
  });

  it('should display current values for all parameters', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    expect(screen.getByText('Current value: 0.001')).toBeInTheDocument();
    expect(screen.getByText('Current value: 32')).toBeInTheDocument();
    expect(screen.getByText('Current value: adam')).toBeInTheDocument();
    expect(screen.getByText('Current value: my-model')).toBeInTheDocument();
  });

  it('should render number input for number type parameters', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    const learningRateInput = screen.getByLabelText('learning_rate') as HTMLInputElement;
    expect(learningRateInput.type).toBe('number');
    expect(learningRateInput.value).toBe('0.001');
  });

  it('should render text input for text type parameters', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    const modelNameInput = screen.getByLabelText('model_name') as HTMLInputElement;
    expect(modelNameInput.type).toBe('text');
    expect(modelNameInput.value).toBe('my-model');
  });

  it('should render dropdown for dropdown type parameters', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    const optimizerSelect = screen.getByLabelText('optimizer') as HTMLSelectElement;
    expect(optimizerSelect.tagName).toBe('SELECT');
    expect(optimizerSelect.value).toBe('adam');
  });

  it('should display all dropdown options', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    expect(screen.getByText('adam')).toBeInTheDocument();
    expect(screen.getByText('sgd')).toBeInTheDocument();
    expect(screen.getByText('rmsprop')).toBeInTheDocument();
  });

  it('should call onChange when number input value changes', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    const learningRateInput = screen.getByLabelText('learning_rate');
    fireEvent.change(learningRateInput, { target: { value: '0.01' } });

    expect(onChange).toHaveBeenCalledWith([
      { name: 'learning_rate', value: 0.01, type: 'number' },
      { name: 'batch_size', value: 32, type: 'number' },
      { name: 'optimizer', value: 'adam', type: 'dropdown', options: ['adam', 'sgd', 'rmsprop'] },
      { name: 'model_name', value: 'my-model', type: 'text' },
    ]);
  });

  it('should call onChange when text input value changes', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    const modelNameInput = screen.getByLabelText('model_name');
    fireEvent.change(modelNameInput, { target: { value: 'new-model-name' } });

    expect(onChange).toHaveBeenCalledWith([
      { name: 'learning_rate', value: 0.001, type: 'number' },
      { name: 'batch_size', value: 32, type: 'number' },
      { name: 'optimizer', value: 'adam', type: 'dropdown', options: ['adam', 'sgd', 'rmsprop'] },
      { name: 'model_name', value: 'new-model-name', type: 'text' },
    ]);
  });

  it('should call onChange when dropdown value changes', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    const optimizerSelect = screen.getByLabelText('optimizer');
    fireEvent.change(optimizerSelect, { target: { value: 'sgd' } });

    expect(onChange).toHaveBeenCalledWith([
      { name: 'learning_rate', value: 0.001, type: 'number' },
      { name: 'batch_size', value: 32, type: 'number' },
      { name: 'optimizer', value: 'sgd', type: 'dropdown', options: ['adam', 'sgd', 'rmsprop'] },
      { name: 'model_name', value: 'my-model', type: 'text' },
    ]);
  });

  it('should update displayed value in real-time when input changes', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <HyperparameterForm parameters={mockParameters} onChange={onChange} />
    );

    const learningRateInput = screen.getByLabelText('learning_rate');
    fireEvent.change(learningRateInput, { target: { value: '0.01' } });

    // Get the updated parameters from the onChange call
    const updatedParams = onChange.mock.calls[0][0];

    // Rerender with updated parameters
    rerender(<HyperparameterForm parameters={updatedParams} onChange={onChange} />);

    expect(screen.getByText('Current value: 0.01')).toBeInTheDocument();
  });

  it('should display empty state when no parameters provided', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={[]} onChange={onChange} />);

    expect(screen.getByText('No parameters to configure')).toBeInTheDocument();
  });

  it('should format parameter names with proper capitalization', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    // learning_rate should become "Learning Rate"
    expect(screen.getByText('Learning Rate')).toBeInTheDocument();
    // batch_size should become "Batch Size"
    expect(screen.getByText('Batch Size')).toBeInTheDocument();
  });

  it('should handle multiple rapid changes', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    const learningRateInput = screen.getByLabelText('learning_rate');
    
    fireEvent.change(learningRateInput, { target: { value: '0.01' } });
    fireEvent.change(learningRateInput, { target: { value: '0.02' } });
    fireEvent.change(learningRateInput, { target: { value: '0.03' } });

    expect(onChange).toHaveBeenCalledTimes(3);
    expect(onChange.mock.calls[2][0][0].value).toBe(0.03);
  });

  it('should preserve other parameter values when one changes', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    const learningRateInput = screen.getByLabelText('learning_rate');
    fireEvent.change(learningRateInput, { target: { value: '0.01' } });

    const updatedParams = onChange.mock.calls[0][0];
    
    // Check that other parameters remain unchanged
    expect(updatedParams[1]).toEqual(mockParameters[1]); // batch_size
    expect(updatedParams[2]).toEqual(mockParameters[2]); // optimizer
    expect(updatedParams[3]).toEqual(mockParameters[3]); // model_name
  });

  it('should handle invalid number input gracefully', () => {
    const onChange = vi.fn();
    render(<HyperparameterForm parameters={mockParameters} onChange={onChange} />);

    const learningRateInput = screen.getByLabelText('learning_rate');
    fireEvent.change(learningRateInput, { target: { value: 'invalid' } });

    // Invalid input (NaN) should trigger onChange with 0
    expect(onChange).toHaveBeenCalled();
    const updatedParams = onChange.mock.calls[0][0];
    expect(updatedParams[0].value).toBe(0);
  });
});
