import type { Model, Parameter, ModelService as IModelService } from '../types';
import { ApiClient, ApiError } from './apiClient';

/**
 * Mock data for models
 */
const MOCK_MODELS: Model[] = [
  {
    id: '1',
    name: 'MobileNet V2',
    type: 'Image Classification',
    creator: 'Qualcomm AI Hub',
    profileStatus: 'AI HUB PROFILED',
    description: 'Efficient mobile architecture for image classification',
    url: 'https://aihub.qualcomm.com/models/mobilenet_v2',
  },
  {
    id: '2',
    name: 'Yolo v8',
    type: 'Object Detection',
    creator: 'Qualcomm AI Hub',
    profileStatus: 'AI HUB PROFILED',
    description: 'Real-time object detection model',
    url: 'https://aihub.qualcomm.com/models/yolov8_det',
  },
  {
    id: '3',
    name: 'Llama 3.2 3B',
    type: 'Text Generation',
    creator: 'Qualcomm AI Hub',
    profileStatus: 'AI HUB PROFILED',
    description: 'Instruction-tuned large language model',
    url: 'https://aihub.qualcomm.com/models/llama_v3_2_3b_instruct',
  },
  {
    id: '4',
    name: 'Llama 3.1 8B',
    type: 'Text Generation',
    creator: 'Qualcomm AI Hub',
    profileStatus: 'AI HUB PROFILED',
    description: 'Instruction-tuned large language model',
    url: 'https://aihub.qualcomm.com/models/llama_v3_1_8b_instruct',
  },
];

/**
 * Mock parameters for models
 */
const MOCK_PARAMETERS: Record<string, Parameter[]> = {
  default: [
    {
      name: 'learning_rate',
      value: 0.001,
      type: 'number',
    },
    {
      name: 'batch_size',
      value: 32,
      type: 'number',
    },
    {
      name: 'epochs',
      value: 10,
      type: 'number',
    },
    {
      name: 'train_only_top_layer',
      value: 'True',
      type: 'dropdown',
      options: ['True', 'False'],
    },
    {
      name: 'reinitialize_top_layer',
      value: 'False',
      type: 'dropdown',
      options: ['True', 'False'],
    },
  ],
};

/**
 * ModelService implementation with mock data
 */
export class ModelService extends ApiClient implements IModelService {
  /**
   * Get all available models with optional filtering
   */
  async getModels(filter?: string): Promise<Model[]> {
    await this['simulateDelay']();

    if (filter === 'Qualcomm AI Hub') {
      return MOCK_MODELS.filter((model) => model.creator === 'Qualcomm AI Hub');
    }

    return MOCK_MODELS;
  }

  /**
   * Get details for a specific model
   */
  async getModelById(id: string): Promise<Model> {
    await this['simulateDelay']();

    const model = MOCK_MODELS.find((m) => m.id === id);

    if (!model) {
      throw new ApiError('MODEL_NOT_FOUND', `Model with id ${id} not found`);
    }

    return model;
  }

  /**
   * Get model parameters/hyperparameters
   */
  async getModelParameters(modelId: string): Promise<Parameter[]> {
    await this['simulateDelay']();

    const model = MOCK_MODELS.find((m) => m.id === modelId);

    if (!model) {
      throw new ApiError('MODEL_NOT_FOUND', `Model with id ${modelId} not found`);
    }

    return MOCK_PARAMETERS.default;
  }
}

// Export singleton instance
export const modelService = new ModelService();
