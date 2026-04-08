import { useState, useEffect, useCallback } from 'react';
import type { Model } from '../types';
import { modelService } from '../services/modelService';

interface UseModelSelectionOptions {
  itemsPerPage?: number;
  initialModel?: Model | null;
}

interface UseModelSelectionReturn {
  models: Model[];
  filteredModels: Model[];
  paginatedModels: Model[];
  selectedModel: Model | null;
  activeFilter: string;
  currentPage: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;
  setSelectedModel: (model: Model | null) => void;
  setActiveFilter: (filter: string) => void;
  setCurrentPage: (page: number) => void;
  refetch: () => Promise<void>;
}

export function useModelSelection(
  options: UseModelSelectionOptions = {}
): UseModelSelectionReturn {
  const { itemsPerPage = 10, initialModel = null } = options;

  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<Model | null>(initialModel);
  const [activeFilter, setActiveFilterState] = useState<string>('All');
  const [currentPage, setCurrentPageState] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch models from API
  const fetchModels = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedModels = await modelService.getModels(
        activeFilter === 'All' ? undefined : activeFilter
      );
      setModels(fetchedModels);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch models');
      setModels([]);
    } finally {
      setIsLoading(false);
    }
  }, [activeFilter]);

  // Fetch models on mount and when filter changes
  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  // Filter models based on active filter
  const filteredModels = models;

  // Calculate pagination
  const totalPages = Math.ceil(filteredModels.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedModels = filteredModels.slice(startIndex, endIndex);

  // Set active filter and reset to page 1
  const setActiveFilter = useCallback((filter: string) => {
    setActiveFilterState(filter);
    setCurrentPageState(1);
  }, []);

  // Set current page
  const setCurrentPage = useCallback((page: number) => {
    setCurrentPageState(page);
  }, []);

  return {
    models,
    filteredModels,
    paginatedModels,
    selectedModel,
    activeFilter,
    currentPage,
    totalPages,
    isLoading,
    error,
    setSelectedModel,
    setActiveFilter,
    setCurrentPage,
    refetch: fetchModels,
  };
}
