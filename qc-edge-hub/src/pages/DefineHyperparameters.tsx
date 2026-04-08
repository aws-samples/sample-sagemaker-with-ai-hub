import { useState, useEffect } from 'react';
import { ModelHeader, HyperparameterForm, Button, PlatformLogo } from '../components';
import { useModel } from '../contexts/ModelContext';
import { useConfig } from '../contexts/ConfigContext';
import { useWorkflow } from '../contexts/WorkflowContext';
import { modelService } from '../services/modelService';
import type { Parameter } from '../types';

export function DefineHyperparameters() {
  const { selectedModel } = useModel();
  const { hyperparameters, setHyperparameters } = useConfig();
  const { markStepCompleted, setCurrentStep } = useWorkflow();
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch parameters for the selected model
  useEffect(() => {
    const fetchParameters = async () => {
      if (!selectedModel) {
        setError('No model selected. Please select a model first.');
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const params = await modelService.getModelParameters(selectedModel.id);
        
        // If we have saved hyperparameters, merge them with the fetched parameters
        const mergedParams = params.map((param) => {
          const savedValue = hyperparameters[param.name];
          return savedValue !== undefined
            ? { ...param, value: savedValue as string | number }
            : param;
        });

        setParameters(mergedParams);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load parameters');
        setParameters([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchParameters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedModel]); // Only re-fetch when model changes, not when hyperparameters change

  const handleParametersChange = (updatedParams: Parameter[]) => {
    setParameters(updatedParams);
  };

  const handleNext = () => {
    // Convert parameters array to hyperparameters object
    const hyperparamsObject = parameters.reduce(
      (acc, param) => {
        acc[param.name] = param.value;
        return acc;
      },
      {} as Record<string, unknown>
    );

    // Save to ConfigContext
    setHyperparameters(hyperparamsObject);

    // Mark this step as completed
    markStepCompleted('define-hyperparameters');
    
    // Navigate to next step
    setCurrentStep('discover-dataset');
  };

  if (!selectedModel) {
    return (
      <div>
        <div className="bg-yellow-900/20 border border-yellow-700 rounded-md p-4">
          <p className="text-yellow-400">
            No model selected. Please select a model first.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Select Hyperparameters
          </h1>
          <p className="text-gray-400">
            Configure the training parameters for your model
          </p>
        </div>
        <PlatformLogo platform="aws" />
      </div>

      {/* Model Header */}
      <ModelHeader model={selectedModel} />

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          <p className="text-gray-400 mt-4">Loading parameters...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-md p-4 mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Hyperparameter Form */}
      {!isLoading && !error && (
        <>
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 mb-6">
            <h2 className="text-xl font-semibold text-white mb-4">
              Hyperparameters
            </h2>
            <HyperparameterForm
              parameters={parameters}
              onChange={handleParametersChange}
            />
          </div>

          {/* Next Button */}
          <div className="flex justify-end">
            <Button onClick={handleNext} size="lg">
              Next
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
