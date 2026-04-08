import type { Artifact, DownloadService as IDownloadService } from '../types';
import { ApiClient, ApiError } from './apiClient';

/**
 * DownloadService implementation with mock data
 */
export class DownloadService extends ApiClient implements IDownloadService {
  /**
   * Get available artifacts
   */
  async getArtifacts(modelId: string): Promise<Artifact[]> {
    await this['simulateDelay']();

    if (!modelId) {
      throw new ApiError('INVALID_PARAMETERS', 'Model ID is required');
    }

    // Return mock artifacts
    const artifacts: Artifact[] = [
      {
        id: `${modelId}-dataset-train`,
        title: 'Training Dataset',
        platform: 'All Platforms',
        type: 'dataset',
        location: `/downloads/${modelId}/training-dataset.zip`,
      },
      {
        id: `${modelId}-dataset-val`,
        title: 'Validation Dataset',
        platform: 'All Platforms',
        type: 'dataset',
        location: `/downloads/${modelId}/validation-dataset.zip`,
      },
      {
        id: `${modelId}-model-dlc`,
        title: 'Compiled Model (DLC)',
        platform: 'Snapdragon',
        type: 'model',
        location: `/downloads/${modelId}/model.dlc`,
      },
      {
        id: `${modelId}-model-onnx`,
        title: 'ONNX Model',
        platform: 'All Platforms',
        type: 'model',
        location: `/downloads/${modelId}/model.onnx`,
      },
      {
        id: `${modelId}-model-tflite`,
        title: 'TensorFlow Lite Model',
        platform: 'Mobile',
        type: 'model',
        location: `/downloads/${modelId}/model.tflite`,
      },
    ];

    return artifacts;
  }

  /**
   * Download artifact
   */
  async downloadArtifact(artifactId: string): Promise<Blob> {
    await this['simulateDelay'](500);

    if (!artifactId) {
      throw new ApiError('INVALID_PARAMETERS', 'Artifact ID is required');
    }

    // Create a mock blob for download
    const mockContent = `Mock artifact content for ${artifactId}`;
    const blob = new Blob([mockContent], { type: 'application/octet-stream' });

    return blob;
  }
}

// Export singleton instance
export const downloadService = new DownloadService();
