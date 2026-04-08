import { useState, useEffect } from 'react';
import { ModelHeader, Button, PlatformLogo, Select, JobStatus } from '../components';
import { useModel } from '../contexts/ModelContext';
import { useJobs } from '../contexts/JobContext';
import { useWorkflow } from '../contexts/WorkflowContext';
import { compilationService } from '../services/compilationService';

// Available devices with enabled status
const DEVICES = [
  { value: 'IoT - RB3 Gen2', label: 'IoT - RB3 Gen2', enabled: true },
  { value: 'Mobile - Samsung Galaxy S25', label: 'Mobile - Samsung Galaxy S25', enabled: false },
  { value: 'Auto - SA7255P ADP', label: 'Auto - SA7255P ADP', enabled: false },
  { value: 'Compute - Snapdragon X Elite', label: 'Compute - Snapdragon X Elite', enabled: false },
];

// Available model formats with enabled status
const MODEL_FORMATS = [
  { value: 'TFLite', label: 'TFLite', enabled: true },
  { value: 'ONNX', label: 'ONNX', enabled: false },
  { value: 'QNN', label: 'QNN', enabled: false },
];

// Quantization options
const QUANTIZATION_OPTIONS = [
  { value: 'true', label: 'True', disabled: false },
  { value: 'false', label: 'False', disabled: true },
];

export function Compile() {
  const { selectedModel } = useModel();
  const { compilationJob, setCompilationJob } = useJobs();
  const { markStepCompleted, setCurrentStep } = useWorkflow();
  const [isCompiling, setIsCompiling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetDevice, setTargetDevice] = useState<string>(DEVICES[0].value);
  const [modelFormat, setModelFormat] = useState<string>(MODEL_FORMATS[0].value);
  const [quantization, setQuantization] = useState<string>('true');

  // Poll compilation job status
  useEffect(() => {
    if (!compilationJob || compilationJob.status === 'completed' || compilationJob.status === 'failed') {
      return;
    }

    const pollInterval = setInterval(async () => {
      try {
        const updatedJob = await compilationService.getCompilationStatus(compilationJob.id);
        setCompilationJob(updatedJob);

        if (updatedJob.status === 'completed') {
          setIsCompiling(false);
          clearInterval(pollInterval);
        } else if (updatedJob.status === 'failed') {
          setIsCompiling(false);
          setError('Compilation job failed');
          clearInterval(pollInterval);
        }
      } catch (err) {
        console.error('Failed to poll compilation status:', err);
      }
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [compilationJob, setCompilationJob]);

  const handleCompile = async () => {
    if (!selectedModel) {
      setError('No model selected');
      return;
    }

    setIsCompiling(true);
    setError(null);

    try {
      const job = await compilationService.startCompilation(selectedModel.id);
      setCompilationJob(job);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start compilation');
      setIsCompiling(false);
    }
  };

  const handleNext = () => {
    if (!compilationJob || compilationJob.status !== 'completed') {
      setError('Please wait for compilation to complete before proceeding');
      return;
    }

    // Mark this step as completed
    markStepCompleted('compile');

    // Navigate to next step
    setCurrentStep('profile');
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

  const canCompile = !isCompiling && (!compilationJob || compilationJob.status === 'failed');
  const canProceed = compilationJob?.status === 'completed';

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Compile Fine-Tuned Model</h1>
          <p className="text-gray-400">Compile your model for target hardware</p>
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

      {/* Compilation Job Status - Always show as placeholder */}
      <div className="mb-6">
        {compilationJob ? (
          <JobStatus 
            job={{
              ...compilationJob,
              metadata: {
                device: targetDevice,
                format: modelFormat,
              }
            }} 
            showMetadata={false}
            showResultUrl={false}
          />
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

      {/* Compilation Configuration */}
      <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 mb-6">
        <h3 className="text-lg font-medium text-gray-200 mb-4">Compilation Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Target Device Selection */}
          <div>
            <label htmlFor="target-device" className="block text-sm font-medium text-gray-300 mb-2">
              Target Device
            </label>
            <Select
              id="target-device"
              value={targetDevice}
              onChange={(e) => setTargetDevice(e.target.value)}
              className="w-full"
              aria-label="Target Device"
              options={DEVICES.map((device) => ({
                value: device.value,
                label: device.label,
                disabled: !device.enabled,
              }))}
            />
          </div>

          {/* Model Format Selection */}
          <div>
            <label htmlFor="model-format" className="block text-sm font-medium text-gray-300 mb-2">
              Model Format
            </label>
            <Select
              id="model-format"
              value={modelFormat}
              onChange={(e) => setModelFormat(e.target.value)}
              className="w-full"
              aria-label="Model Format"
              options={MODEL_FORMATS.map((format) => ({
                value: format.value,
                label: format.label,
                disabled: !format.enabled,
              }))}
            />
          </div>

          {/* Quantization Selection */}
          <div>
            <label htmlFor="quantization" className="block text-sm font-medium text-gray-300 mb-2">
              Quantization
            </label>
            <Select
              id="quantization"
              value={quantization}
              onChange={(e) => setQuantization(e.target.value)}
              className="w-full"
              aria-label="Quantization"
              options={QUANTIZATION_OPTIONS}
            />
          </div>
        </div>
      </div>

      {/* Compilation Job Details */}
      {compilationJob && (
        <div className="space-y-6 mb-6">
          {/* Compilation Information */}
          {compilationJob.status === 'completed' && (
            <>
              <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-medium text-gray-200">Information</h3>
                  <a
                    href="https://workbench.aihub.qualcomm.com/jobs/jprelm1e5/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
                  >
                    View Compile Job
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
                      <div className="text-gray-200 font-medium">mobilenet_v2_flowers_npu_int8</div>
                    </div>
                  </div>

                  {/* Source Model */}
                  <div className="flex items-start space-x-3">
                    <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                      <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-400 mb-1">Source Model</div>
                      <div className="text-gray-200 font-medium">MobileNetV2 (mm5202g2m)</div>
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

                  {/* Input Specs */}
                  <div className="flex items-start space-x-3">
                    <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                      <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-400 mb-1">Input Specs</div>
                      <div className="text-gray-200 font-mono text-sm">image: float32[1, 3, 224, 224]</div>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="flex items-start space-x-3">
                    <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                      <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-400 mb-1">Options</div>
                      <div className="text-gray-200 font-mono text-sm">--target_runtime tflite --quantize_full_type int8 --quantize_io</div>
                    </div>
                  </div>

                  {/* Versions */}
                  <div className="flex items-start space-x-3">
                    <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                      <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-400 mb-1">Versions</div>
                      <div className="text-gray-200 text-sm">TensorFlow Lite : 2.16.1</div>
                      <div className="text-gray-200 text-sm">AI Hub : aihub-2025.11.18.0</div>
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

                  {/* Submission / Compilation Time */}
                  <div className="flex items-start space-x-3">
                    <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                      <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-400 mb-1">Submission / Completion Time</div>
                      <div className="text-gray-200">11/30/2025, 12:17:26 PM</div>
                      <div className="text-gray-200">11/30/2025, 12:18:05 PM</div>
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

              {/* Target Information */}
              <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-200 mb-3">Target Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Target Model */}
                  <div className="flex items-start space-x-3">
                    <div className="bg-gray-700 rounded-full p-2 mt-0.5">
                      <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-400 mb-1">Target Model</div>
                      <div className="text-gray-200 font-mono text-sm">job_iprelmle_optimized_tflite mng9o95ea</div>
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
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        {(!compilationJob || compilationJob.status !== 'completed') && (
          <Button
            onClick={handleCompile}
            disabled={!canCompile}
            variant={canCompile ? 'primary' : 'secondary'}
            size="lg"
          >
            {isCompiling ? 'Compiling...' : 'Start Compilation'}
          </Button>
        )}

        <Button onClick={handleNext} disabled={!canProceed} size="lg">
          Next
        </Button>
      </div>
    </div>
  );
}
