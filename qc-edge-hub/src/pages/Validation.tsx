import { useState, useEffect } from 'react';
import { ModelHeader, ValidationResults, Button, ModelComparison, PlatformLogo } from '../components';
import { useModel } from '../contexts/ModelContext';
import { useJobs } from '../contexts/JobContext';
import { useWorkflow } from '../contexts/WorkflowContext';
import { validationService } from '../services/validationService';

export function Validation() {
  const { selectedModel } = useModel();
  const { validationResults, setValidationResults } = useJobs();
  const { markStepCompleted, setCurrentStep } = useWorkflow();
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModelComparison, setShowModelComparison] = useState(false);
  const [showConfusionMatrices, setShowConfusionMatrices] = useState(false);
  const [showMetrics, setShowMetrics] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>('/sunflowers_01.png');
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [completedTime, setCompletedTime] = useState<Date | null>(null);
  const [progress, setProgress] = useState(0);

  // Staggered loading effect when validation results arrive
  useEffect(() => {
    if (validationResults && !isValidating) {
      // Show model comparison immediately
      setShowModelComparison(true);
      
      // Show confusion matrices after 0.5 seconds
      const confusionTimer = setTimeout(() => {
        setShowConfusionMatrices(true);
      }, 500);

      // Show metrics after 1 second (0.5s after confusion matrices)
      const metricsTimer = setTimeout(() => {
        setShowMetrics(true);
      }, 1000);

      return () => {
        clearTimeout(confusionTimer);
        clearTimeout(metricsTimer);
      };
    } else if (!validationResults) {
      // Reset visibility when results are cleared
      setShowModelComparison(false);
      setShowConfusionMatrices(false);
      setShowMetrics(false);
    }
  }, [validationResults, isValidating]);

  // Animate progress while validating
  useEffect(() => {
    if (!isValidating) {
      setProgress(0);
      return;
    }

    const duration = 3000; // 3 seconds
    const startProgressTime = Date.now();

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startProgressTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);

      if (newProgress >= 100) {
        clearInterval(progressInterval);
      }
    }, 50);

    return () => clearInterval(progressInterval);
  }, [isValidating]);

  const handleValidate = async () => {
    if (!selectedModel) {
      setError('No model selected');
      return;
    }

    setIsValidating(true);
    setError(null);
    setStartTime(new Date());
    setCompletedTime(null);

    try {
      const results = await validationService.runValidation(selectedModel.id);
      setValidationResults(results);
      setCompletedTime(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run validation');
    } finally {
      setIsValidating(false);
    }
  };

  const handleNext = () => {
    if (!validationResults) {
      setError('Please run validation before proceeding');
      return;
    }

    // Mark this step as completed
    markStepCompleted('validation');

    // Navigate to next step
    setCurrentStep('compile');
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

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Validate Fine-Tuned Model</h1>
          <p className="text-gray-400">Validate your model's performance and accuracy</p>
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

      {/* Validation Job Status - Always show as placeholder */}
      <div className="mb-6">
        {isValidating || validationResults ? (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-3">
            <div className="flex items-center gap-8 text-sm flex-wrap">
              <span className="text-base font-medium text-gray-200 whitespace-nowrap">Job Status:</span>
              
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Job:</span>
                <span className="text-gray-200 font-medium">Validation</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-400">Status:</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    validationResults
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-blue-500/20 text-blue-400'
                  }`}
                >
                  {isValidating ? 'Validating...' : 'Completed'}
                </span>
              </div>

              {startTime && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">Started:</span>
                  <span className="text-gray-200 text-xs">{startTime.toLocaleString()}</span>
                </div>
              )}

              {completedTime && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">Completed:</span>
                  <span className="text-gray-200 text-xs">{completedTime.toLocaleString()}</span>
                </div>
              )}

              {isValidating && (
                <div className="flex-1 min-w-[100px] flex items-center gap-2">
                  <div className="flex-1 bg-gray-700 rounded-full h-1.5">
                    <div 
                      className="bg-orange-500 h-1.5 rounded-full transition-all duration-100 ease-linear"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {Math.round(progress)}%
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

      {/* Image Selector - Show before validation */}
      {!validationResults && (
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 mb-6">
          <div className="mb-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
              <h3 className="text-lg font-medium text-gray-200">
                Model Comparison: Pre-trained vs Fine-tuned
              </h3>
              <div></div>
              <div></div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="flex flex-col">
              <div className="relative bg-gray-800 border border-gray-700 rounded-lg p-4 flex items-center justify-center h-64">
                <img
                  src={selectedImage || '/sunflowers_01.png'}
                  alt="Test sample"
                  className="max-w-full max-h-full object-contain rounded"
                />
                {/* Loading overlay */}
                {isValidating && (
                  <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-lg flex flex-col items-center justify-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                    <p className="text-gray-300 mt-4 text-sm">Running validation...</p>
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file && file.type.startsWith('image/')) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const imageUrl = event.target?.result as string;
                        setSelectedImage(imageUrl);
                      };
                      reader.readAsDataURL(file);
                    }
                  };
                  input.click();
                }}
                disabled={isValidating}
                className="mt-3 w-full px-3 py-2 text-sm bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Upload Image
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Model Comparison - Show after validation */}
      {validationResults && showModelComparison && (
        <ModelComparison
          sampleImage={selectedImage || '/sunflowers_01.png'}
          preTrainedResults={[
            { label: 'other', confidence: 0.45 },
            { label: 'daisy', confidence: 0.22 },
            { label: 'sunflowers', confidence: 0.15 },
            { label: 'roses', confidence: 0.10 },
            { label: 'tulips', confidence: 0.05 },
            { label: 'dandelion', confidence: 0.03 },
          ]}
          fineTunedResults={[
            { label: 'sunflowers', confidence: 0.93 },
            { label: 'daisy', confidence: 0.04 },
            { label: 'tulips', confidence: 0.02 },
            { label: 'dandelion', confidence: 0.01 },
            { label: 'roses', confidence: 0.00 },
            { label: 'other', confidence: 0.00 },
          ]}
          leftBarColor="green"
          rightBarColor="orange"
          rightBadgeLabel="Improved inference"
          allowImageUpload={true}
          onImageChange={setSelectedImage}
        />
      )}

      {/* Validation Results */}
      {validationResults && (
        <div className="mb-6">
          <ValidationResults 
            results={validationResults} 
            showConfusionMatrices={showConfusionMatrices}
            showMetrics={showMetrics}
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        {!validationResults && (
          <Button
            onClick={handleValidate}
            disabled={isValidating}
            variant={!isValidating ? 'primary' : 'secondary'}
            size="lg"
          >
            {isValidating ? 'Validating...' : 'Validate'}
          </Button>
        )}

        <Button onClick={handleNext} disabled={!validationResults} size="lg">
          Next
        </Button>
      </div>
    </div>
  );
}
