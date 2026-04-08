import { useState, useEffect } from 'react';
import { ModelHeader, Button, PlatformLogo } from '../components';
import { useModel } from '../contexts/ModelContext';
import { useConfig } from '../contexts/ConfigContext';
import { useWorkflow } from '../contexts/WorkflowContext';
import { datasetService } from '../services/datasetService';
import type { Dataset } from '../types';

export function DiscoverDataset() {
  const { selectedModel } = useModel();
  const {
    trainingDataset,
    setTrainingDataset,
    validationDataset,
    setValidationDataset,
  } = useConfig();
  const { markStepCompleted, setCurrentStep } = useWorkflow();
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedPair, setSelectedPair] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingTrain, setIsUploadingTrain] = useState(false);
  const [isUploadingVal, setIsUploadingVal] = useState(false);
  const [trainUploadProgress, setTrainUploadProgress] = useState(0);
  const [valUploadProgress, setValUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Fetch datasets on mount
  useEffect(() => {
    const fetchDatasets = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await datasetService.getDatasets();
        setDatasets(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load datasets');
        setDatasets([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDatasets();
  }, []);

  const handlePairSelect = (pairId: string) => {
    setSelectedPair(pairId);
    if (pairId) {
      // Auto-fill both datasets based on pair selection
      const trainDataset = datasets.find((d) => d.id === pairId + '-train');
      const valDataset = datasets.find((d) => d.id === pairId + '-val');
      setTrainingDataset(trainDataset || null);
      setValidationDataset(valDataset || null);
    } else {
      setTrainingDataset(null);
      setValidationDataset(null);
    }
  };

  const handleTrainUpload = async (file: File) => {
    try {
      setIsUploadingTrain(true);
      setTrainUploadProgress(0);
      setError(null);

      const progressInterval = setInterval(() => {
        setTrainUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      const newDataset = await datasetService.uploadDataset(file);
      clearInterval(progressInterval);
      setTrainUploadProgress(100);

      setDatasets((prev) => [...prev, newDataset]);
      setTrainingDataset(newDataset);
      setSelectedPair(''); // Clear pair selection when manually uploading

      setTimeout(() => {
        setIsUploadingTrain(false);
        setTrainUploadProgress(0);
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload training dataset');
      setIsUploadingTrain(false);
      setTrainUploadProgress(0);
    }
  };

  const handleValUpload = async (file: File) => {
    try {
      setIsUploadingVal(true);
      setValUploadProgress(0);
      setError(null);

      const progressInterval = setInterval(() => {
        setValUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      const newDataset = await datasetService.uploadDataset(file);
      clearInterval(progressInterval);
      setValUploadProgress(100);

      setDatasets((prev) => [...prev, newDataset]);
      setValidationDataset(newDataset);
      setSelectedPair(''); // Clear pair selection when manually uploading

      setTimeout(() => {
        setIsUploadingVal(false);
        setValUploadProgress(0);
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload validation dataset');
      setIsUploadingVal(false);
      setValUploadProgress(0);
    }
  };

  const handleNext = () => {
    if (!trainingDataset || !validationDataset) {
      setError('Please select both training and validation datasets before proceeding.');
      return;
    }

    // Mark this step as completed
    markStepCompleted('discover-dataset');

    // Navigate to next step
    setCurrentStep('fine-tune');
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

  // Get unique dataset pairs (assuming naming convention: name-train, name-val)
  const datasetPairs = Array.from(
    new Set(
      datasets
        .filter((d) => d.name.includes('-train') || d.name.includes('-val'))
        .map((d) => d.name.replace(/-train|-val/, ''))
    )
  );

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Select Dataset (train & validation)</h1>
          <p className="text-gray-400">
            Select a dataset pair or upload separate training and validation datasets
          </p>
        </div>
        <PlatformLogo platform="aws" />
      </div>

      {/* Model Header */}
      <ModelHeader model={selectedModel} />

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-md p-4 mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          <p className="text-gray-400 mt-4">Loading datasets...</p>
        </div>
      )}

      {/* Dataset Selection */}
      {!isLoading && (
        <>
          {/* Pre-configured Dataset Pairs */}
          {datasetPairs.length > 0 && (
            <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 mb-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-base font-medium text-gray-200 whitespace-nowrap">
                  Pre-configured Dataset Pairs
                </h3>
                <select
                  id="dataset-pair"
                  value={selectedPair}
                  onChange={(e) => handlePairSelect(e.target.value)}
                  className="w-[480px] px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  aria-label="Select dataset pair (auto-fills train & validation)"
                >
                  <option value="">Custom (uploaded) dataset pair...</option>
                  {datasetPairs.map((pair) => (
                    <option key={pair} value={pair}>
                      {pair}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Manual Dataset Upload */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Training Dataset Upload */}
            <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
              <h3 className="text-lg font-medium text-gray-200 mb-4">Training Dataset</h3>
              {trainingDataset ? (
                <div className="mb-4 p-3 bg-gray-800 rounded border border-gray-700">
                  <div className="text-sm text-gray-400">Selected:</div>
                  <div className="text-gray-200 font-medium">{trainingDataset.name}</div>
                  <div className="text-sm text-gray-400 font-mono">{trainingDataset.path}</div>
                  <button
                    onClick={() => setTrainingDataset(null)}
                    className="mt-2 text-sm text-red-400 hover:text-red-300"
                  >
                    Clear
                  </button>
                </div>
              ) : (
                <div
                  className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-gray-600 transition-colors"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const files = e.dataTransfer.files;
                    if (files.length > 0) handleTrainUpload(files[0]);
                  }}
                >
                  {isUploadingTrain ? (
                    <div className="space-y-3">
                      <div className="text-gray-200">Uploading...</div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-orange-500 h-2 rounded-full transition-all"
                          style={{ width: `${trainUploadProgress}%` }}
                        />
                      </div>
                      <div className="text-sm text-gray-400">{trainUploadProgress}%</div>
                    </div>
                  ) : (
                    <>
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="mt-4 text-gray-200">
                        <label htmlFor="train-upload" className="cursor-pointer">
                          <span className="text-orange-500 hover:text-orange-400">
                            Upload training data
                          </span>
                          <span className="text-gray-400"> or drag and drop</span>
                        </label>
                        <input
                          id="train-upload"
                          type="file"
                          className="sr-only"
                          onChange={(e) => {
                            const files = e.target.files;
                            if (files && files.length > 0) handleTrainUpload(files[0]);
                          }}
                          disabled={isUploadingTrain}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-2">ZIP, TAR, or folder</p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Validation Dataset Upload */}
            <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
              <h3 className="text-lg font-medium text-gray-200 mb-4">Validation Dataset</h3>
              {validationDataset ? (
                <div className="mb-4 p-3 bg-gray-800 rounded border border-gray-700">
                  <div className="text-sm text-gray-400">Selected:</div>
                  <div className="text-gray-200 font-medium">{validationDataset.name}</div>
                  <div className="text-sm text-gray-400 font-mono">{validationDataset.path}</div>
                  <button
                    onClick={() => setValidationDataset(null)}
                    className="mt-2 text-sm text-red-400 hover:text-red-300"
                  >
                    Clear
                  </button>
                </div>
              ) : (
                <div
                  className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-gray-600 transition-colors"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const files = e.dataTransfer.files;
                    if (files.length > 0) handleValUpload(files[0]);
                  }}
                >
                  {isUploadingVal ? (
                    <div className="space-y-3">
                      <div className="text-gray-200">Uploading...</div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-orange-500 h-2 rounded-full transition-all"
                          style={{ width: `${valUploadProgress}%` }}
                        />
                      </div>
                      <div className="text-sm text-gray-400">{valUploadProgress}%</div>
                    </div>
                  ) : (
                    <>
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="mt-4 text-gray-200">
                        <label htmlFor="val-upload" className="cursor-pointer">
                          <span className="text-orange-500 hover:text-orange-400">
                            Upload validation data
                          </span>
                          <span className="text-gray-400"> or drag and drop</span>
                        </label>
                        <input
                          id="val-upload"
                          type="file"
                          className="sr-only"
                          onChange={(e) => {
                            const files = e.target.files;
                            if (files && files.length > 0) handleValUpload(files[0]);
                          }}
                          disabled={isUploadingVal}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-2">ZIP, TAR, or folder</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Next Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleNext}
              size="lg"
              disabled={!trainingDataset || !validationDataset}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
