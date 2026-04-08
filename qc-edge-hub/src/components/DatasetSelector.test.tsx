import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { DatasetSelector } from './DatasetSelector';
import type { Dataset } from '../types';

const mockDatasets: Dataset[] = [
  {
    id: '1',
    name: 'ImageNet-1K',
    path: '/datasets/imagenet-1k',
    size: 150000000000,
    type: 'image',
  },
  {
    id: '2',
    name: 'COCO-2017',
    path: '/datasets/coco-2017',
    size: 25000000000,
    type: 'image',
  },
  {
    id: '3',
    name: 'CIFAR-10',
    path: '/datasets/cifar-10',
    size: 170000000,
    type: 'image',
  },
];

describe('DatasetSelector', () => {
  it('renders list of datasets', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    expect(screen.getByText('ImageNet-1K')).toBeInTheDocument();
    expect(screen.getByText('COCO-2017')).toBeInTheDocument();
    expect(screen.getByText('CIFAR-10')).toBeInTheDocument();
  });

  it('displays dataset paths', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    expect(screen.getByText('/datasets/imagenet-1k')).toBeInTheDocument();
    expect(screen.getByText('/datasets/coco-2017')).toBeInTheDocument();
    expect(screen.getByText('/datasets/cifar-10')).toBeInTheDocument();
  });

  it('highlights selected dataset', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    const { container } = render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={mockDatasets[0]}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    const selectedRadio = container.querySelector('input[type="radio"]:checked');
    expect(selectedRadio).toBeInTheDocument();
  });

  it('calls onSelect when dataset is clicked', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    fireEvent.click(screen.getByText('ImageNet-1K'));
    expect(onSelect).toHaveBeenCalledWith(mockDatasets[0]);
  });

  it('expands dataset details when expand button is clicked', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    // Initially, size details should not be visible
    expect(screen.queryByText('139.70 GB')).not.toBeInTheDocument();

    // Click the expand button (chevron)
    const expandButtons = screen.getAllByRole('button');
    const firstExpandButton = expandButtons.find((btn) =>
      btn.querySelector('svg')
    );
    
    if (firstExpandButton) {
      fireEvent.click(firstExpandButton);
    }

    // Now size should be visible
    expect(screen.getByText('139.70 GB')).toBeInTheDocument();
  });

  it('displays upload area', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    expect(screen.getByText(/Upload a file/)).toBeInTheDocument();
    expect(screen.getByText(/or drag and drop/)).toBeInTheDocument();
  });

  it('calls onUpload when file is selected', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    const file = new File(['content'], 'test.zip', { type: 'application/zip' });
    const input = screen.getByLabelText(/Upload a file/);

    fireEvent.change(input, { target: { files: [file] } });

    expect(onUpload).toHaveBeenCalledWith(file);
  });

  it('displays upload progress when uploading', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
        isUploading={true}
        uploadProgress={45}
      />
    );

    expect(screen.getByText('Uploading...')).toBeInTheDocument();
    expect(screen.getByText('45%')).toBeInTheDocument();
  });

  it('handles drag and drop', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    const { container } = render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    const dropZone = container.querySelector('[class*="border-dashed"]');
    expect(dropZone).toBeInTheDocument();

    if (dropZone) {
      const file = new File(['content'], 'test.zip', { type: 'application/zip' });
      const dataTransfer = {
        files: [file],
      };

      fireEvent.dragOver(dropZone, { dataTransfer });
      fireEvent.drop(dropZone, { dataTransfer });

      expect(onUpload).toHaveBeenCalledWith(file);
    }
  });

  it('formats file sizes correctly', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    // Expand first dataset to see size
    const expandButtons = screen.getAllByRole('button');
    const firstExpandButton = expandButtons.find((btn) =>
      btn.querySelector('svg')
    );
    
    if (firstExpandButton) {
      fireEvent.click(firstExpandButton);
    }

    // Check GB formatting
    expect(screen.getByText('139.70 GB')).toBeInTheDocument();
  });

  it('displays radio buttons for each dataset', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    const { container } = render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={null}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    const radioButtons = container.querySelectorAll('input[type="radio"]');
    expect(radioButtons).toHaveLength(mockDatasets.length);
  });

  it('only one radio button can be selected at a time', () => {
    const onSelect = vi.fn();
    const onUpload = vi.fn();

    const { container, rerender } = render(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={mockDatasets[0]}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    let checkedRadios = container.querySelectorAll('input[type="radio"]:checked');
    expect(checkedRadios).toHaveLength(1);

    // Rerender with different selection
    rerender(
      <DatasetSelector
        datasets={mockDatasets}
        selectedDataset={mockDatasets[1]}
        onSelect={onSelect}
        onUpload={onUpload}
      />
    );

    checkedRadios = container.querySelectorAll('input[type="radio"]:checked');
    expect(checkedRadios).toHaveLength(1);
  });
});
