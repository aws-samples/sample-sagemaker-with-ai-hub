import { useState, useEffect, useRef } from 'react';
import { ModelHeader, Button, PlatformLogo, HyperparameterForm } from '../components';
import { useModel } from '../contexts/ModelContext';
import { useConfig } from '../contexts/ConfigContext';
import { useJobs } from '../contexts/JobContext';
import { useWorkflow } from '../contexts/WorkflowContext';
import { trainingService } from '../services/trainingService';
import { modelService } from '../services/modelService';
import type { Parameter } from '../types';

// Available training algorithms
const TRAINING_ALGORITHMS = ['adam', 'sgd', 'rmsprop', 'adagrad'];

// Available AWS ML instance types
const INSTANCE_TYPES = [
  'ml.m5.large',
  'ml.m5.xlarge',
  'ml.m5.2xlarge',
  'ml.m5.4xlarge',
  'ml.p3.2xlarge',
  'ml.p3.8xlarge',
  'ml.p3.16xlarge',
  'ml.g4dn.xlarge',
  'ml.g4dn.2xlarge',
  'ml.g4dn.4xlarge',
];

export function FineTune() {
  const { selectedModel } = useModel();
  const {
    hyperparameters,
    setHyperparameters,
    trainingDataset,
    validationDataset,
    trainingAlgorithm: savedAlgorithm,
    setTrainingAlgorithm: saveTrainingAlgorithm,
    instanceType: savedInstanceType,
    setInstanceType: saveInstanceType,
  } = useConfig();
  const { trainingJob, setTrainingJob } = useJobs();
  const { markStepCompleted, setCurrentStep } = useWorkflow();

  const [algorithm, setAlgorithm] = useState<string>(savedAlgorithm || 'adam');
  const [instanceType, setInstanceType] = useState<string>(savedInstanceType || INSTANCE_TYPES[0]);
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [isLoadingParams, setIsLoadingParams] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const trainingStartTimeRef = useRef<number | null>(null);

  // Fetch parameters for the selected model
  useEffect(() => {
    const fetchParameters = async () => {
      if (!selectedModel) {
        return;
      }

      setIsLoadingParams(true);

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
        console.error('Failed to load parameters:', err);
      } finally {
        setIsLoadingParams(false);
      }
    };

    fetchParameters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedModel]);

  // Animate training progress
  useEffect(() => {
    if (!trainingJob || trainingJob.status !== 'running') {
      trainingStartTimeRef.current = null;
      return;
    }

    if (!trainingStartTimeRef.current) {
      trainingStartTimeRef.current = Date.now();
    }

    const duration = 5000; // 5 seconds

    const progressInterval = setInterval(() => {
      if (trainingStartTimeRef.current) {
        const elapsed = Date.now() - trainingStartTimeRef.current;
        const progress = Math.min((elapsed / duration) * 100, 100);
        setTrainingProgress(progress);

        if (progress >= 100) {
          clearInterval(progressInterval);
        }
      }
    }, 50); // Update every 50ms for smooth animation

    return () => clearInterval(progressInterval);
  }, [trainingJob, trainingJob?.id, trainingJob?.status]);

  // Poll training job status
  useEffect(() => {
    if (!trainingJob || trainingJob.status === 'completed' || trainingJob.status === 'failed') {
      return;
    }

    const pollInterval = setInterval(async () => {
      try {
        const updatedJob = await trainingService.getTrainingStatus(trainingJob.id);
        setTrainingJob(updatedJob);

        if (updatedJob.status === 'completed') {
          setIsTraining(false);
          setTrainingProgress(100);
          clearInterval(pollInterval);
        } else if (updatedJob.status === 'failed') {
          setIsTraining(false);
          setError('Training job failed');
          clearInterval(pollInterval);
        }
      } catch (err) {
        console.error('Failed to poll training status:', err);
      }
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [trainingJob, setTrainingJob]);

  const handleAlgorithmChange = (newAlgorithm: string) => {
    setAlgorithm(newAlgorithm);
    saveTrainingAlgorithm(newAlgorithm);
  };

  const handleInstanceTypeChange = (newInstanceType: string) => {
    setInstanceType(newInstanceType);
    saveInstanceType(newInstanceType);
  };

  const handleParametersChange = (updatedParams: Parameter[]) => {
    setParameters(updatedParams);
    
    // Save to context
    const newHyperparameters: Record<string, string | number> = {};
    updatedParams.forEach((param) => {
      newHyperparameters[param.name] = param.value;
    });
    setHyperparameters(newHyperparameters);
  };

  const handleTrainModel = async () => {
    if (!selectedModel) {
      setError('No model selected');
      return;
    }

    if (!trainingDataset || !validationDataset || !algorithm || !instanceType) {
      setError('Please complete the training configuration');
      return;
    }

    setIsTraining(true);
    setError(null);

    try {
      const job = await trainingService.startTraining({
        modelId: selectedModel.id,
        trainingDataset: trainingDataset.id,
        validationDataset: validationDataset.id,
        algorithm,
        instanceType,
        hyperparameters,
      });

      setTrainingJob(job);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start training');
      setIsTraining(false);
    }
  };

  const handleNext = () => {
    if (!trainingJob || trainingJob.status !== 'completed') {
      setError('Please wait for training to complete before proceeding');
      return;
    }

    // Mark this step as completed
    markStepCompleted('fine-tune');

    // Navigate to next step
    setCurrentStep('validation');
  };

  if (!selectedModel) {
    return (
      <div>
        <div className="bg-yellow-900/20 border border-yellow-700 rounded-md p-4">
          <p className="text-yellow-400">No model selected. Please select a model first.</p>
        </div>
      </div>
    );
  }

  const isConfigComplete =
    trainingDataset !== null &&
    validationDataset !== null &&
    algorithm !== '' &&
    instanceType !== '';
  const canTrain =
    isConfigComplete && !isTraining && (!trainingJob || trainingJob.status === 'failed');
  const canProceed = trainingJob?.status === 'completed';

  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Fine-tune Model on Amazon SageMaker</h1>
          <p className="text-gray-400">Configure training parameters and start model training</p>
        </div>
        <PlatformLogo platform="aws" />
      </div>

      {/* Model Header */}
      <ModelHeader model={selectedModel} />

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-md p-3 mb-4">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Training Job Status - Always show as placeholder */}
      <div className="mb-4">
        {trainingJob ? (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-3">
            <div className="flex items-center gap-8 text-sm flex-wrap">
              <span className="text-base font-medium text-gray-200 whitespace-nowrap">Job Status:</span>
              
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Job:</span>
                <span className="text-gray-200 font-medium">{trainingJob.name}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-400">Status:</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    trainingJob.status === 'completed'
                      ? 'bg-green-500/20 text-green-400'
                      : trainingJob.status === 'failed'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-blue-500/20 text-blue-400'
                  }`}
                >
                  {trainingJob.status === 'running' ? 'Training...' : trainingJob.status}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-400">Started:</span>
                <span className="text-gray-200 text-xs">{new Date(trainingJob.createdAt).toLocaleString()}</span>
              </div>

              {trainingJob.completedAt && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">Completed:</span>
                  <span className="text-gray-200 text-xs">{new Date(trainingJob.completedAt).toLocaleString()}</span>
                </div>
              )}

              {trainingJob.status === 'running' && (
                <div className="flex-1 min-w-[100px] flex items-center gap-2">
                  <div className="flex-1 bg-gray-700 rounded-full h-1.5">
                    <div 
                      className="bg-orange-500 h-1.5 rounded-full transition-all duration-100 ease-linear"
                      style={{ width: `${trainingProgress}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {Math.round(trainingProgress)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-3">
            <div className="flex items-center gap-8 text-sm">
              <span className="text-base font-medium text-gray-200 whitespace-nowrap">Job Status:</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Status:</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-500/20 text-gray-400">
                  No job running
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Training Configuration - Single Card */}
      {isLoadingParams ? (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          <p className="text-gray-400 mt-4">Loading configuration...</p>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 mb-6">
          <h3 className="text-lg font-medium text-gray-200 mb-6">Training Configuration</h3>
          
          {/* Instance Type and Optimizer - Side by Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 pb-6 border-b border-gray-800">
            {/* Instance Type */}
            <div>
              <label htmlFor="instance-type" className="block text-sm font-medium text-gray-300 mb-2">
                Instance Type
              </label>
              <select
                id="instance-type"
                value={instanceType}
                onChange={(e) => handleInstanceTypeChange(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {INSTANCE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Training Algorithm/Optimizer */}
            <div>
              <label htmlFor="algorithm" className="block text-sm font-medium text-gray-300 mb-2">
                Optimizer
              </label>
              <select
                id="algorithm"
                value={algorithm}
                onChange={(e) => handleAlgorithmChange(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {TRAINING_ALGORITHMS.map((alg) => (
                  <option key={alg} value={alg}>
                    {alg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Hyperparameters */}
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-4">Hyperparameters</h4>
            <HyperparameterForm
              parameters={parameters}
              onChange={handleParametersChange}
            />
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        {(!trainingJob || trainingJob.status !== 'completed') && (
          <Button
            onClick={handleTrainModel}
            disabled={!canTrain}
            variant={canTrain ? 'primary' : 'secondary'}
            size="lg"
          >
            {isTraining ? 'Training...' : 'Train Model'}
          </Button>
        )}

        <Button onClick={handleNext} disabled={!canProceed} size="lg">
          Next
        </Button>
      </div>
    </div>
  );
}
