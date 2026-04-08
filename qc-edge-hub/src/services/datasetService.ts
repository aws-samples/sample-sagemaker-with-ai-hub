import type { Dataset, DatasetService as IDatasetService } from '../types';
import { ApiClient, ApiError } from './apiClient';

/**
 * Mock data for datasets
 */
const MOCK_DATASETS: Dataset[] = [
  // Dataset pairs (train/val) - in specified order
  {
    id: 'tf_flowers-train',
    name: 'tf_flowers-train',
    path: '/datasets/tf_flowers/train',
    size: 180000000, // 180MB
    type: 'image',
  },
  {
    id: 'tf_flowers-val',
    name: 'tf_flowers-val',
    path: '/datasets/tf_flowers/val',
    size: 38000000, // 38MB
    type: 'image',
  },
  {
    id: 'mnist-train',
    name: 'mnist-train',
    path: '/datasets/mnist/train',
    size: 40000000, // 40MB
    type: 'image',
  },
  {
    id: 'mnist-val',
    name: 'mnist-val',
    path: '/datasets/mnist/val',
    size: 10000000, // 10MB
    type: 'image',
  },
  {
    id: 'imagenet-1k-train',
    name: 'imagenet-1k-train',
    path: '/datasets/imagenet-1k/train',
    size: 120000000000, // 120GB
    type: 'image',
  },
  {
    id: 'imagenet-1k-val',
    name: 'imagenet-1k-val',
    path: '/datasets/imagenet-1k/val',
    size: 30000000000, // 30GB
    type: 'image',
  },
];

/**
 * DatasetService implementation with mock data
 */
export class DatasetService extends ApiClient implements IDatasetService {
  private uploadedDatasets: Dataset[] = [];

  /**
   * Get available datasets
   */
  async getDatasets(): Promise<Dataset[]> {
    await this['simulateDelay']();
    return [...MOCK_DATASETS, ...this.uploadedDatasets];
  }

  /**
   * Upload a new dataset
   */
  async uploadDataset(file: File): Promise<Dataset> {
    await this['simulateDelay'](1000); // Longer delay for upload simulation

    if (!file) {
      throw new ApiError('DATASET_UPLOAD_FAILED', 'No file provided');
    }

    if (file.size === 0) {
      throw new ApiError('DATASET_UPLOAD_FAILED', 'File is empty');
    }

    // Create a new dataset from the uploaded file
    const newDataset: Dataset = {
      id: `uploaded-${Date.now()}`,
      name: file.name,
      path: `/datasets/uploaded/${file.name}`,
      size: file.size,
      type: file.type || 'unknown',
    };

    this.uploadedDatasets.push(newDataset);

    return newDataset;
  }

  /**
   * Get dataset details
   */
  async getDatasetById(id: string): Promise<Dataset> {
    await this['simulateDelay']();

    const allDatasets = [...MOCK_DATASETS, ...this.uploadedDatasets];
    const dataset = allDatasets.find((d) => d.id === id);

    if (!dataset) {
      throw new ApiError('DATASET_NOT_FOUND', `Dataset with id ${id} not found`);
    }

    return dataset;
  }
}

// Export singleton instance
export const datasetService = new DatasetService();
