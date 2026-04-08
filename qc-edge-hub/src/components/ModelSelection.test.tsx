import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ModelTable } from './ModelTable';
import { FilterBar } from './FilterBar';
import { Pagination } from './Pagination';
import type { Model } from '../types';

describe('ModelTable', () => {
  const mockModels: Model[] = [
    {
      id: '1',
      name: 'ResNet-50',
      type: 'Image Classification',
      creator: 'Qualcomm AI Hub',
      profileStatus: 'AI HUB PROFILED',
    },
    {
      id: '2',
      name: 'MobileNet-v2',
      type: 'Image Classification',
      creator: 'Qualcomm AI Hub',
      url: 'https://aihub.qualcomm.com/models/mobilenet_v2',
    },
  ];

  it('should render model table with all columns', () => {
    const onSelect = vi.fn();
    render(
      <ModelTable models={mockModels} selectedModel={null} onSelect={onSelect} />
    );

    expect(screen.getByText('Model Name')).toBeInTheDocument();
    expect(screen.getByText('Model Type')).toBeInTheDocument();
    expect(screen.getByText('Creator')).toBeInTheDocument();
    expect(screen.getByText('Profile Status')).toBeInTheDocument();
  });

  it('should render all models', () => {
    const onSelect = vi.fn();
    render(
      <ModelTable models={mockModels} selectedModel={null} onSelect={onSelect} />
    );

    expect(screen.getByText('ResNet-50')).toBeInTheDocument();
    expect(screen.getByText('MobileNet-v2')).toBeInTheDocument();
  });

  it('should display profile status badge when available', () => {
    const onSelect = vi.fn();
    render(
      <ModelTable models={mockModels} selectedModel={null} onSelect={onSelect} />
    );

    expect(screen.getByText('AI HUB PROFILED')).toBeInTheDocument();
  });

  it('should display "--" when profile status is not available', () => {
    const onSelect = vi.fn();
    render(
      <ModelTable models={mockModels} selectedModel={null} onSelect={onSelect} />
    );

    expect(screen.getByText('--')).toBeInTheDocument();
  });

  it('should render radio buttons for each model', () => {
    const onSelect = vi.fn();
    render(
      <ModelTable models={mockModels} selectedModel={null} onSelect={onSelect} />
    );

    const radioButtons = screen.getAllByRole('radio');
    expect(radioButtons).toHaveLength(2);
  });

  it('should call onSelect when radio button is clicked', () => {
    const onSelect = vi.fn();
    render(
      <ModelTable models={mockModels} selectedModel={null} onSelect={onSelect} />
    );

    const firstRadio = screen.getAllByRole('radio')[0];
    fireEvent.click(firstRadio);

    expect(onSelect).toHaveBeenCalledWith(mockModels[0]);
  });

  it('should highlight selected model row', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ModelTable
        models={mockModels}
        selectedModel={mockModels[0]}
        onSelect={onSelect}
      />
    );

    const selectedRow = container.querySelector('tr.bg-gray-800\\/70');
    expect(selectedRow).toBeInTheDocument();
  });

  it('should check radio button for selected model', () => {
    const onSelect = vi.fn();
    render(
      <ModelTable
        models={mockModels}
        selectedModel={mockModels[0]}
        onSelect={onSelect}
      />
    );

    const radioButtons = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(radioButtons[0].checked).toBe(true);
    expect(radioButtons[1].checked).toBe(false);
  });

  it('should display "No models found" when models array is empty', () => {
    const onSelect = vi.fn();
    render(<ModelTable models={[]} selectedModel={null} onSelect={onSelect} />);

    expect(screen.getByText('No models found')).toBeInTheDocument();
  });

  it('should render model names as links', () => {
    const onSelect = vi.fn();
    render(
      <ModelTable models={mockModels} selectedModel={null} onSelect={onSelect} />
    );

    const link = screen.getByText('MobileNet-v2');
    expect(link.tagName).toBe('A');
  });
});

describe('FilterBar', () => {
  it('should render all filter options', () => {
    const onFilterChange = vi.fn();
    render(<FilterBar activeFilter="All" onFilterChange={onFilterChange} />);

    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('Qualcomm AI Hub')).toBeInTheDocument();
  });

  it('should highlight active filter', () => {
    const onFilterChange = vi.fn();
    render(<FilterBar activeFilter="All" onFilterChange={onFilterChange} />);

    const allButton = screen.getByText('All');
    expect(allButton).toHaveClass('bg-orange-500');
  });

  it('should call onFilterChange when filter is clicked', () => {
    const onFilterChange = vi.fn();
    render(<FilterBar activeFilter="All" onFilterChange={onFilterChange} />);

    const qualcommButton = screen.getByText('Qualcomm AI Hub');
    fireEvent.click(qualcommButton);

    expect(onFilterChange).toHaveBeenCalledWith('Qualcomm AI Hub');
  });

  it('should apply correct aria-pressed attribute', () => {
    const onFilterChange = vi.fn();
    render(<FilterBar activeFilter="All" onFilterChange={onFilterChange} />);

    const allButton = screen.getByText('All');
    expect(allButton).toHaveAttribute('aria-pressed', 'true');

    const qualcommButton = screen.getByText('Qualcomm AI Hub');
    expect(qualcommButton).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('Pagination', () => {
  it('should display pagination info', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        currentPage={1}
        totalPages={5}
        totalItems={50}
        itemsPerPage={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText('Showing 1 to 10 of 50 items')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
  });

  it('should render Previous and Next buttons', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        currentPage={2}
        totalPages={5}
        totalItems={50}
        itemsPerPage={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText('Previous')).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeInTheDocument();
  });

  it('should disable Previous button on first page', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        currentPage={1}
        totalPages={5}
        totalItems={50}
        itemsPerPage={10}
        onPageChange={onPageChange}
      />
    );

    const previousButton = screen.getByText('Previous');
    expect(previousButton).toBeDisabled();
  });

  it('should disable Next button on last page', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        currentPage={5}
        totalPages={5}
        totalItems={50}
        itemsPerPage={10}
        onPageChange={onPageChange}
      />
    );

    const nextButton = screen.getByText('Next');
    expect(nextButton).toBeDisabled();
  });

  it('should call onPageChange with next page when Next is clicked', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        currentPage={2}
        totalPages={5}
        totalItems={50}
        itemsPerPage={10}
        onPageChange={onPageChange}
      />
    );

    const nextButton = screen.getByText('Next');
    fireEvent.click(nextButton);

    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('should call onPageChange with previous page when Previous is clicked', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        currentPage={3}
        totalPages={5}
        totalItems={50}
        itemsPerPage={10}
        onPageChange={onPageChange}
      />
    );

    const previousButton = screen.getByText('Previous');
    fireEvent.click(previousButton);

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('should calculate correct item range for middle page', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        currentPage={3}
        totalPages={5}
        totalItems={50}
        itemsPerPage={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText('Showing 21 to 30 of 50 items')).toBeInTheDocument();
  });

  it('should calculate correct item range for last page with partial items', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        currentPage={3}
        totalPages={3}
        totalItems={25}
        itemsPerPage={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText('Showing 21 to 25 of 25 items')).toBeInTheDocument();
  });
});
