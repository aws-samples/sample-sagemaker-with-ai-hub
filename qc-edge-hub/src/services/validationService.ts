import type { ValidationResult, ValidationService as IValidationService } from '../types';
import { ApiClient, ApiError } from './apiClient';

/**
 * ValidationService implementation with mock data
 */
export class ValidationService extends ApiClient implements IValidationService {
  /**
   * Run validation
   */
  async runValidation(modelId: string): Promise<ValidationResult> {
    await this['simulateDelay'](4000);

    if (!modelId) {
      throw new ApiError('INVALID_PARAMETERS', 'Model ID is required');
    }

    // Generate mock validation results with tf_flowers classes
    // Pretrained model performs poorly (not trained on flowers)
    // Fine-tuned model performs much better (trained on tf_flowers dataset)
    const classes = ['daisy', 'dandelion', 'roses', 'sunflowers', 'tulips', 'other'];

    const result: ValidationResult = {
      classes,
      metrics: [
        {
          className: 'daisy',
          precision: 0.91,
          recall: 0.91,
          f1Score: 0.91,
        },
        {
          className: 'dandelion',
          precision: 0.96,
          recall: 0.96,
          f1Score: 0.96,
        },
        {
          className: 'roses',
          precision: 0.83,
          recall: 0.83,
          f1Score: 0.83,
        },
        {
          className: 'sunflowers',
          precision: 0.93,
          recall: 0.93,
          f1Score: 0.93,
        },
        {
          className: 'tulips',
          precision: 0.86,
          recall: 0.86,
          f1Score: 0.86,
        },
        {
          className: 'other',
          precision: 0.0,
          recall: 0.0,
          f1Score: 0.0,
        },
      ],
      // Pretrained model: confused, lots of misclassifications (Acc = 15.20%)
      // Mostly predicts "other" classes
      pretrainedMatrix: [
        [38, 0, 0, 0, 0, 12],    // daisy
        [7, 0, 0, 0, 0, 43],     // dandelion
        [2, 0, 0, 0, 0, 48],     // roses
        [27, 0, 0, 0, 0, 23],    // sunflowers
        [5, 0, 0, 0, 0, 45],     // tulips
        [0, 0, 0, 0, 0, 0],      // other
      ],
      // Fine-tuned model: much better, clear diagonal (Acc = 87.20%)
      // Only predicts the 5 flower classes
      fineTunedMatrix: [
        [45, 3, 1, 1, 0, 0],     // daisy
        [2, 44, 0, 3, 1, 0],     // dandelion
        [1, 1, 41, 1, 6, 0],     // roses (middle center: 43 -> 41)
        [0, 3, 0, 46, 1, 0],     // sunflowers
        [0, 0, 6, 2, 42, 0],     // tulips
        [0, 0, 0, 0, 0, 0],      // other
      ],
      pretrainedAccuracy: 0.1520,  // 15.20% - very poor performance
      fineTunedAccuracy: 0.8720,   // 87.20% - excellent performance
    };

    return result;
  }
}

// Export singleton instance
export const validationService = new ValidationService();
