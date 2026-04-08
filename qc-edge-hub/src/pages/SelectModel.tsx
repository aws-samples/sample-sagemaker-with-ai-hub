import { ModelTable, FilterBar, Pagination, Button, PlatformLogo } from '../components';
import { useModelSelection } from '../hooks';
import { useModel } from '../contexts/ModelContext';
import { useWorkflow } from '../contexts/WorkflowContext';
import type { Model } from '../types';

export function SelectModel() {
  const { selectedModel: globalSelectedModel, setSelectedModel: setGlobalSelectedModel } = useModel();
  const { markStepCompleted, setCurrentStep } = useWorkflow();
  const {
    paginatedModels,
    filteredModels,
    selectedModel,
    activeFilter,
    currentPage,
    totalPages,
    isLoading,
    error,
    setSelectedModel: setLocalSelectedModel,
    setActiveFilter,
    setCurrentPage,
  } = useModelSelection({ itemsPerPage: 10, initialModel: globalSelectedModel });

  const handleModelSelect = (model: Model) => {
    // Update local state
    setLocalSelectedModel(model);
    // Immediately save to global context so it persists
    setGlobalSelectedModel(model);
  };

  const handleNext = () => {
    if (!selectedModel) {
      alert('Please select a model before proceeding');
      return;
    }
    // Mark this step as completed
    markStepCompleted('select-model');
    // Navigate to next step
    setCurrentStep('discover-dataset');
  };

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Select Model</h1>
          <p className="text-gray-400">
            Choose an AI model to begin your deployment workflow
          </p>
        </div>
        <PlatformLogo platform="aws" />
      </div>

      {/* Filter Bar */}
      <div className="mb-6">
        <FilterBar activeFilter={activeFilter} onFilterChange={setActiveFilter} />
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          <p className="text-gray-400 mt-4">Loading models...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-md p-4 mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Model Table */}
      {!isLoading && !error && (
        <>
          <div className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
            <ModelTable
              models={paginatedModels}
              selectedModel={selectedModel}
              onSelect={handleModelSelect}
            />
          </div>

          {/* Pagination */}
          {filteredModels.length > 10 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredModels.length}
              itemsPerPage={10}
              onPageChange={setCurrentPage}
            />
          )}

          {/* Next Button */}
          <div className="mt-8 flex justify-end">
            <Button onClick={handleNext} size="lg" disabled={!selectedModel}>
              Next
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
