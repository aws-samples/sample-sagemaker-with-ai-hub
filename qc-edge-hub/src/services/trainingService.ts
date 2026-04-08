import type { Job, TrainingConfig, TrainingService as ITrainingService } from '../types';
import { ApiClient, ApiError } from './apiClient';

/**
 * TrainingService implementation with mock data
 */
export class TrainingService extends ApiClient implements ITrainingService {
  private jobs: Map<string, Job> = new Map();

  /**
   * Start training job
   */
  async startTraining(config: TrainingConfig): Promise<Job> {
    await this['simulateDelay']();

    // Validate configuration
    if (!config.modelId) {
      throw new ApiError('INVALID_PARAMETERS', 'Model ID is required');
    }

    if (!config.trainingDataset) {
      throw new ApiError('INVALID_PARAMETERS', 'Training dataset is required');
    }

    if (!config.validationDataset) {
      throw new ApiError('INVALID_PARAMETERS', 'Validation dataset is required');
    }

    if (!config.algorithm) {
      throw new ApiError('INVALID_PARAMETERS', 'Training algorithm is required');
    }

    // Create a new training job
    const jobId = `train-${Date.now()}`;
    const job: Job = {
      id: jobId,
      name: 'Model Training',
      status: 'running',
      createdAt: new Date().toISOString(),
      metadata: {
        modelId: config.modelId,
        trainingDataset: config.trainingDataset,
        validationDataset: config.validationDataset,
        algorithm: config.algorithm,
        hyperparameters: config.hyperparameters,
      },
    };

    this.jobs.set(jobId, job);

    // Simulate job completion after 5 seconds
    setTimeout(() => {
      const updatedJob = this.jobs.get(jobId);
      if (updatedJob) {
        updatedJob.status = 'completed';
        updatedJob.completedAt = new Date().toISOString();
        updatedJob.resultUrl = `/results/training/${jobId}`;
        this.jobs.set(jobId, updatedJob);
      }
    }, 5000);

    return job;
  }

  /**
   * Get training job status
   */
  async getTrainingStatus(jobId: string): Promise<Job> {
    await this['simulateDelay'](100);

    const job = this.jobs.get(jobId);

    if (!job) {
      throw new ApiError('JOB_NOT_FOUND', `Training job with id ${jobId} not found`);
    }

    return job;
  }
}

// Export singleton instance
export const trainingService = new TrainingService();
