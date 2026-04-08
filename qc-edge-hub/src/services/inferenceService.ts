import type {
  Job,
  InferenceResult,
  InferenceService as IInferenceService,
} from '../types';
import { ApiClient, ApiError } from './apiClient';

/**
 * InferenceService implementation with mock data
 */
export class InferenceService extends ApiClient implements IInferenceService {
  private jobs: Map<string, Job> = new Map();
  private results: Map<string, InferenceResult> = new Map();

  /**
   * Start inference job
   */
  async startInference(modelId: string, inputData: string): Promise<Job> {
    await this['simulateDelay']();

    if (!modelId) {
      throw new ApiError('INVALID_PARAMETERS', 'Model ID is required');
    }

    if (!inputData) {
      throw new ApiError('INVALID_PARAMETERS', 'Input data is required');
    }

    // Create a new inference job
    const jobId = `inference-${Date.now()}`;
    const job: Job = {
      id: jobId,
      name: 'Model Inference',
      status: 'running',
      createdAt: new Date().toISOString(),
      metadata: {
        modelId,
        inputData,
      },
    };

    this.jobs.set(jobId, job);

    // Create mock inference results
    const inferenceResult: InferenceResult = {
      input: inputData,
      output: 'Cat (confidence: 0.95)',
      timestamp: new Date().toISOString(),
    };

    this.results.set(jobId, inferenceResult);

    // Simulate job completion after 3 seconds
    setTimeout(() => {
      const updatedJob = this.jobs.get(jobId);
      if (updatedJob) {
        updatedJob.status = 'completed';
        updatedJob.completedAt = new Date().toISOString();
        updatedJob.resultUrl = `/results/inference/${jobId}`;
        this.jobs.set(jobId, updatedJob);
      }
    }, 3000);

    return job;
  }

  /**
   * Get inference status
   */
  async getInferenceStatus(jobId: string): Promise<Job> {
    await this['simulateDelay'](100);

    const job = this.jobs.get(jobId);

    if (!job) {
      throw new ApiError('JOB_NOT_FOUND', `Inference job with id ${jobId} not found`);
    }

    return job;
  }

  /**
   * Get inference results
   */
  async getInferenceResults(jobId: string): Promise<InferenceResult> {
    await this['simulateDelay']();

    const result = this.results.get(jobId);

    if (!result) {
      throw new ApiError(
        'INFERENCE_RESULTS_NOT_FOUND',
        `Inference results for job ${jobId} not found`
      );
    }

    return result;
  }
}

// Export singleton instance
export const inferenceService = new InferenceService();
