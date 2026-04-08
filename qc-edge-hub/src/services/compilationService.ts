import type { Job, CompilationService as ICompilationService } from '../types';
import { ApiClient, ApiError } from './apiClient';

/**
 * CompilationService implementation with mock data
 */
export class CompilationService extends ApiClient implements ICompilationService {
  private jobs: Map<string, Job> = new Map();

  /**
   * Start compilation job
   */
  async startCompilation(modelId: string): Promise<Job> {
    await this['simulateDelay']();

    if (!modelId) {
      throw new ApiError('INVALID_PARAMETERS', 'Model ID is required');
    }

    // Create a new compilation job
    const jobId = `compile-${Date.now()}`;
    const job: Job = {
      id: jobId,
      name: 'Model Compilation',
      status: 'running',
      createdAt: new Date().toISOString(),
      metadata: {
        modelId,
        runtime: 'Qualcomm Neural Processing SDK',
        format: 'DLC',
      },
    };

    this.jobs.set(jobId, job);

    // Simulate job completion after 3 seconds
    setTimeout(() => {
      const updatedJob = this.jobs.get(jobId);
      if (updatedJob) {
        updatedJob.status = 'completed';
        updatedJob.completedAt = new Date().toISOString();
        updatedJob.resultUrl = `/results/compilation/${jobId}/model.dlc`;
        this.jobs.set(jobId, updatedJob);
      }
    }, 3000);

    return job;
  }

  /**
   * Get compilation status
   */
  async getCompilationStatus(jobId: string): Promise<Job> {
    await this['simulateDelay'](100);

    const job = this.jobs.get(jobId);

    if (!job) {
      throw new ApiError('JOB_NOT_FOUND', `Compilation job with id ${jobId} not found`);
    }

    return job;
  }
}

// Export singleton instance
export const compilationService = new CompilationService();
