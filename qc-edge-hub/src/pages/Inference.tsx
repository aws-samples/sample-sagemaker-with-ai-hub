import { useState, useEffect } from 'react';
import { ModelHeader, JobStatus, Button, ModelComparison, PlatformLogo } from '../components';
import { useModel } from '../contexts/ModelContext';
import { useJobs } from '../contexts/JobContext';
import { useWorkflow } from '../contexts/WorkflowContext';
import { inferenceService } from '../services/inferenceService';

export function Inference() {
  const { selectedModel } = useModel();
  const { inferenceJob, setInferenceJob, inferenceResults, setInferenceResults } = useJobs();
  const { markStepCompleted, setCurrentStep } = useWorkflow();
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>('/sunflowers_01.png');

  // Fetch results if job is already completed
  useEffect(() => {
    if (inferenceJob && inferenceJob.status === 'completed' && !inferenceResults) {
      // Mark step as completed if job is already done
      markStepCompleted('inference');
      const fetchResults = async () => {
        try {
          const results = await inferenceService.getInferenceResults(inferenceJob.id);
          setInferenceResults(results);
        } catch (err) {
          console.error('Failed to fetch inference results:', err);
        }
      };
      fetchResults();
    }
  }, [inferenceJob, inferenceResults, markStepCompleted, setInferenceResults]);

  // Poll inference job status
  useEffect(() => {
    if (!inferenceJob || inferenceJob.status === 'completed' || inferenceJob.status === 'failed') {
      return;
    }

    const pollInterval = setInterval(async () => {
      try {
        const updatedJob = await inferenceService.getInferenceStatus(inferenceJob.id);
        setInferenceJob(updatedJob);

        if (updatedJob.status === 'completed') {
          setIsRunning(false);
          clearInterval(pollInterval);
          // Mark step as completed when inference finishes
          markStepCompleted('inference');
          // Fetch inference results
          try {
            const results = await inferenceService.getInferenceResults(updatedJob.id);
            setInferenceResults(results);
          } catch (err) {
            console.error('Failed to fetch inference results:', err);
          }
        } else if (updatedJob.status === 'failed') {
          setIsRunning(false);
          setError('Inference job failed');
          clearInterval(pollInterval);
        }
      } catch (err) {
        console.error('Failed to poll inference status:', err);
      }
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [inferenceJob, setInferenceJob, markStepCompleted, setInferenceResults]);

  const handleStartInference = async () => {
    if (!selectedModel) {
      setError('No model selected');
      return;
    }

    setIsRunning(true);
    setError(null);

    try {
      // Use sample input data for demonstration
      const sampleInput = 'sample_image_data';
      const job = await inferenceService.startInference(selectedModel.id, sampleInput);
      setInferenceJob(job);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start inference');
      setIsRunning(false);
    }
  };

  const handleNext = () => {
    if (!inferenceJob || inferenceJob.status !== 'completed') {
      setError('Please wait for inference to complete before proceeding');
      return;
    }

    // Navigate to next step (step is already marked as completed when job finishes)
    setCurrentStep('download');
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

  const canStartInference = !isRunning && (!inferenceJob || inferenceJob.status === 'failed');
  const canProceed = inferenceJob?.status === 'completed';

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Run Inference on Device</h1>
          <p className="text-gray-400">Run inference on your model</p>
        </div>
        <PlatformLogo platform="qualcomm" />
      </div>

      {/* Model Header */}
      <ModelHeader model={selectedModel} />

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-md p-4 mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Inference Job Status - Always show as placeholder */}
      <div className="mb-6">
        {inferenceJob ? (
          <JobStatus job={inferenceJob} showMetadata={false} showResultUrl={false} />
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

      {/* Image Selector - Show before results */}
      {!inferenceResults && (
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 mb-6">
          <div className="flex items-baseline gap-6 mb-4">
            <h3 className="text-lg font-medium text-gray-200">
              Comparison: Fine-tuned vs Edge Inference
            </h3>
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
                {(isRunning || (inferenceJob && inferenceJob.status === 'running')) && (
                  <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-lg flex flex-col items-center justify-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                    <p className="text-gray-300 mt-4 text-sm">Running inference...</p>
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
                disabled={isRunning || (inferenceJob !== null && inferenceJob.status === 'running')}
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

      {/* Model Comparison: Fine-tuned vs Edge Inference */}
      {inferenceResults && inferenceJob?.status === 'completed' && (
        <ModelComparison
          sampleImage={selectedImage || '/sunflowers_01.png'}
          title="Comparison: Fine-tuned vs Edge Inference"
          leftLabel="Fine-tuned Model"
          rightLabel="Edge Inference"
          preTrainedResults={[
            { label: 'sunflowers', confidence: 0.93 },
            { label: 'daisy', confidence: 0.04 },
            { label: 'tulips', confidence: 0.02 },
            { label: 'dandelion', confidence: 0.01 },
            { label: 'roses', confidence: 0.00 },
            { label: 'other', confidence: 0.00 },
          ]}
          fineTunedResults={[
            { label: 'sunflowers', confidence: 0.91 },
            { label: 'daisy', confidence: 0.05 },
            { label: 'tulips', confidence: 0.03 },
            { label: 'dandelion', confidence: 0.01 },
            { label: 'roses', confidence: 0.00 },
            { label: 'other', confidence: 0.00 },
          ]}
          leftBarColor="orange"
          rightBarColor="blue"
          rightBadgeLabel="Optimized on Qualcomm AI Hub"
          allowImageUpload={true}
          onImageChange={setSelectedImage}
        />
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        {(!inferenceJob || inferenceJob.status !== 'completed') && (
          <Button
            onClick={handleStartInference}
            disabled={!canStartInference}
            variant={canStartInference ? 'primary' : 'secondary'}
            size="lg"
          >
            {isRunning ? 'Running Inference...' : 'Start Inference'}
          </Button>
        )}

        <Button onClick={handleNext} disabled={!canProceed} size="lg">
          Next
        </Button>
      </div>
    </div>
  );
}
