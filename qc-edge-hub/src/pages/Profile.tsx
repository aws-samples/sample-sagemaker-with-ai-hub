import { useState, useEffect } from 'react';
import { ModelHeader, JobStatus, Button, PlatformLogo } from '../components';
import { useModel } from '../contexts/ModelContext';
import { useJobs } from '../contexts/JobContext';
import { useWorkflow } from '../contexts/WorkflowContext';
import { profilingService } from '../services/profilingService';

export function Profile() {
  const { selectedModel } = useModel();
  const { profilingJob, setProfilingJob, profilingResults, setProfilingResults } = useJobs();
  const { markStepCompleted, setCurrentStep } = useWorkflow();
  const [isProfiling, setIsProfiling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch results if job is already completed
  useEffect(() => {
    if (profilingJob && profilingJob.status === 'completed' && !profilingResults) {
      const fetchResults = async () => {
        try {
          const results = await profilingService.getProfilingResults(profilingJob.id);
          setProfilingResults(results);
        } catch (err) {
          console.error('Failed to fetch profiling results:', err);
        }
      };
      fetchResults();
    }
  }, [profilingJob, profilingResults, setProfilingResults]);

  // Poll profiling job status
  useEffect(() => {
    if (!profilingJob || profilingJob.status === 'completed' || profilingJob.status === 'failed') {
      return;
    }

    const pollInterval = setInterval(async () => {
      try {
        const updatedJob = await profilingService.getProfilingStatus(profilingJob.id);
        setProfilingJob(updatedJob);

        if (updatedJob.status === 'completed') {
          setIsProfiling(false);
          clearInterval(pollInterval);
          // Fetch profiling results
          try {
            const results = await profilingService.getProfilingResults(updatedJob.id);
            setProfilingResults(results);
          } catch (err) {
            console.error('Failed to fetch profiling results:', err);
          }
        } else if (updatedJob.status === 'failed') {
          setIsProfiling(false);
          setError('Profiling job failed');
          clearInterval(pollInterval);
        }
      } catch (err) {
        console.error('Failed to poll profiling status:', err);
      }
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [profilingJob, setProfilingJob, setProfilingResults]);

  const handleProfile = async () => {
    if (!selectedModel) {
      setError('No model selected');
      return;
    }

    setIsProfiling(true);
    setError(null);

    try {
      const job = await profilingService.startProfiling(selectedModel.id);
      setProfilingJob(job);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start profiling');
      setIsProfiling(false);
    }
  };

  const handleNext = () => {
    if (!profilingJob || profilingJob.status !== 'completed') {
      setError('Please wait for profiling to complete before proceeding');
      return;
    }

    // Mark this step as completed
    markStepCompleted('profile');

    // Navigate to next step
    setCurrentStep('inference');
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

  const canProfile = !isProfiling && (!profilingJob || profilingJob.status === 'failed');
  const canProceed = profilingJob?.status === 'completed';

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Profile Compiled Model</h1>
          <p className="text-gray-400">Profile your model's performance on target hardware</p>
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

      {/* Profiling Job Status - Always show as placeholder */}
      <div className="mb-6">
        {profilingJob ? (
          <JobStatus job={profilingJob} showMetadata={false} showResultUrl={false} />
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

      {/* Profiling Results */}
      {profilingResults && profilingJob?.status === 'completed' && (
        <div className="space-y-6 mb-6">
          {/* Information Section */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-medium text-gray-200">Information</h3>
              <a
                href="https://workbench.aihub.qualcomm.com/jobs/jgzrlqv65/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
              >
                View Profile Job
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="flex items-start space-x-3">
                <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                  <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-400 mb-1">Name</div>
                  <div className="text-gray-200 font-medium">mobilenet_v2_flowers_profile</div>
                </div>
              </div>

              {/* Target Device */}
              <div className="flex items-start space-x-3">
                <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                  <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-400 mb-1">Target Device</div>
                  <div className="text-gray-200 font-medium">Dragonwing RB3 Gen 2 Vision Kit</div>
                  <div className="text-sm text-gray-400">Qualcomm Linux 1.6</div>
                  <div className="text-sm text-gray-400">Qualcomm® Dragonwing™ RB3 Gen 2 | QCS6490</div>
                </div>
              </div>

              {/* Creator */}
              <div className="flex items-start space-x-3">
                <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                  <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-400 mb-1">Creator</div>
                  <div className="text-gray-200 font-medium">duff@amazon.com</div>
                </div>
              </div>

              {/* Target Model */}
              <div className="flex items-start space-x-3">
                <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                  <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-400 mb-1">Target Model</div>
                  <div className="text-gray-200 font-mono text-sm">job_jprelm1e5_optimized_tflite mng9o95eq</div>
                </div>
              </div>

              {/* Input Specs */}
              <div className="flex items-start space-x-3">
                <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                  <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-400 mb-1">Input Specs</div>
                  <div className="text-gray-200 font-mono text-sm">image: int8[1, 3, 224, 224]</div>
                </div>
              </div>

              {/* Submission / Completion Time */}
              <div className="flex items-start space-x-3">
                <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                  <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-400 mb-1">Submission / Completion Time</div>
                  <div className="text-gray-200 text-sm">11/30/2025, 12:19:13 PM</div>
                  <div className="text-gray-200 text-sm">11/30/2025, 12:22:06 PM</div>
                </div>
              </div>

              {/* Versions */}
              <div className="flex items-start space-x-3 md:col-span-2">
                <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                  <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-400 mb-1">Versions</div>
                  <div className="text-gray-200 text-sm">TensorFlow Lite : 2.17.0</div>
                  <div className="text-gray-200 text-sm">QAIRT : v2.39.0.250925215840_163802</div>
                  <div className="text-gray-200 text-sm">QNN TfLite Delegate : v2.39.0.250925215840_163802</div>
                  <div className="text-gray-200 text-sm">Qualcomm Linux : 1.6-ver.1.2</div>
                  <div className="text-gray-200 text-sm">AI Hub : aihub-2025.11.18.0</div>
                </div>
              </div>

              {/* Information */}
              <div className="flex items-start space-x-3 md:col-span-2">
                <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                  <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-400 mb-1">Information</div>
                  <div className="text-gray-200 text-sm">This job targets a newly introduced real device that was previously proxied by "QCS6490 (Proxy)." Profiling results between the two may differ.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Inference Metrics */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-200 mb-4">Inference Metrics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Minimum Inference Time */}
              <div className="text-center">
                <div className="text-sm text-gray-400 mb-2">Minimum Inference Time</div>
                <div className="text-3xl font-bold text-orange-500">0.7 ms</div>
              </div>

              {/* Estimated Peak Memory Usage */}
              <div className="text-center">
                <div className="text-sm text-gray-400 mb-2">Estimated Peak Memory Usage</div>
                <div className="text-3xl font-bold text-orange-500">0 - 6 MB</div>
              </div>

              {/* Compute Units */}
              <div className="text-center">
                <div className="text-sm text-gray-400 mb-2">Compute Units</div>
                <div className="flex items-center justify-center gap-2">
                  <div className="bg-purple-600 rounded-full w-10 h-10 flex items-center justify-center text-white text-sm font-bold">
                    NPU
                  </div>
                  <div className="text-3xl font-bold text-orange-500">70</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        {(!profilingJob || profilingJob.status !== 'completed') && (
          <Button
            onClick={handleProfile}
            disabled={!canProfile}
            variant={canProfile ? 'primary' : 'secondary'}
            size="lg"
          >
            {isProfiling ? 'Profiling...' : 'Start Profiling'}
          </Button>
        )}

        <Button onClick={handleNext} disabled={!canProceed} size="lg">
          Next
        </Button>
      </div>
    </div>
  );
}
