import type {
  Job,
  ProfilingResult,
  ProfilingService as IProfilingService,
} from '../types';
import { ApiClient, ApiError } from './apiClient';

/**
 * ProfilingService implementation with mock data
 */
export class ProfilingService extends ApiClient implements IProfilingService {
  private jobs: Map<string, Job> = new Map();
  private results: Map<string, ProfilingResult> = new Map();

  /**
   * Start profiling job
   */
  async startProfiling(modelId: string): Promise<Job> {
    await this['simulateDelay']();

    if (!modelId) {
      throw new ApiError('INVALID_PARAMETERS', 'Model ID is required');
    }

    // Create a new profiling job
    const jobId = `profile-${Date.now()}`;
    const job: Job = {
      id: jobId,
      name: 'Model Profiling',
      status: 'running',
      createdAt: new Date().toISOString(),
      metadata: {
        modelId,
        device: 'Snapdragon 8 Gen 2',
        inferenceTime: 12.5,
      },
    };

    this.jobs.set(jobId, job);

    // Create mock profiling results
    const profilingResult: ProfilingResult = {
      jobId,
      inferenceTime: 12.5,
      charts: [
        {
          type: 'bar',
          data: {
            labels: ['Conv1', 'Conv2', 'Conv3', 'FC1', 'FC2'],
            values: [2.3, 3.1, 2.8, 1.9, 2.4],
          },
          labels: ['Layer Execution Time (ms)'],
        },
        {
          type: 'pie',
          data: {
            labels: ['Convolution', 'Pooling', 'Fully Connected', 'Activation'],
            values: [45, 15, 25, 15],
          },
          labels: ['Operation Distribution (%)'],
        },
      ],
    };

    this.results.set(jobId, profilingResult);

    // Simulate job completion after 3 seconds
    setTimeout(() => {
      const updatedJob = this.jobs.get(jobId);
      if (updatedJob) {
        updatedJob.status = 'completed';
        updatedJob.completedAt = new Date().toISOString();
        updatedJob.resultUrl = `/results/profiling/${jobId}`;
        this.jobs.set(jobId, updatedJob);
      }
    }, 3000);

    return job;
  }

  /**
   * Get profiling status
   */
  async getProfilingStatus(jobId: string): Promise<Job> {
    await this['simulateDelay'](100);

    const job = this.jobs.get(jobId);

    if (!job) {
      throw new ApiError('JOB_NOT_FOUND', `Profiling job with id ${jobId} not found`);
    }

    return job;
  }

  /**
   * Get profiling results
   */
  async getProfilingResults(jobId: string): Promise<ProfilingResult> {
    await this['simulateDelay']();

    const result = this.results.get(jobId);

    if (!result) {
      throw new ApiError(
        'PROFILING_RESULTS_NOT_FOUND',
        `Profiling results for job ${jobId} not found`
      );
    }

    return result;
  }
}

// Export singleton instance
export const profilingService = new ProfilingService();
