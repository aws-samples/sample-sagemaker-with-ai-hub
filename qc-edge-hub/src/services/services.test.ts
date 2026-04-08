import { describe, it, expect } from 'vitest';
import { modelService } from './modelService';
import { datasetService } from './datasetService';
import { trainingService } from './trainingService';
import { validationService } from './validationService';
import { compilationService } from './compilationService';
import { profilingService } from './profilingService';
import { inferenceService } from './inferenceService';
import { downloadService } from './downloadService';
import { ApiError } from './apiClient';

describe('API Services', () => {
  describe('ModelService', () => {
    it('should get all models', async () => {
      const models = await modelService.getModels();
      expect(models).toBeDefined();
      expect(models.length).toBeGreaterThan(0);
      expect(models[0]).toHaveProperty('id');
      expect(models[0]).toHaveProperty('name');
      expect(models[0]).toHaveProperty('type');
      expect(models[0]).toHaveProperty('creator');
    });

    it('should filter models by Qualcomm AI Hub', async () => {
      const models = await modelService.getModels('Qualcomm AI Hub');
      expect(models).toBeDefined();
      expect(models.every((m) => m.creator === 'Qualcomm AI Hub')).toBe(true);
    });

    it('should get model by id', async () => {
      const model = await modelService.getModelById('1');
      expect(model).toBeDefined();
      expect(model.id).toBe('1');
      expect(model.name).toBe('MobileNet V2');
    });

    it('should throw error for non-existent model', async () => {
      await expect(modelService.getModelById('999')).rejects.toThrow(ApiError);
    });

    it('should get model parameters', async () => {
      const params = await modelService.getModelParameters('1');
      expect(params).toBeDefined();
      expect(params.length).toBeGreaterThan(0);
      expect(params[0]).toHaveProperty('name');
      expect(params[0]).toHaveProperty('value');
      expect(params[0]).toHaveProperty('type');
    });
  });

  describe('DatasetService', () => {
    it('should get all datasets', async () => {
      const datasets = await datasetService.getDatasets();
      expect(datasets).toBeDefined();
      expect(datasets.length).toBeGreaterThan(0);
      expect(datasets[0]).toHaveProperty('id');
      expect(datasets[0]).toHaveProperty('name');
      expect(datasets[0]).toHaveProperty('path');
    });

    it('should get dataset by id', async () => {
      const dataset = await datasetService.getDatasetById('tf_flowers-train');
      expect(dataset).toBeDefined();
      expect(dataset.id).toBe('tf_flowers-train');
      expect(dataset.name).toBe('tf_flowers-train');
    });

    it('should upload a dataset', async () => {
      const file = new File(['test content'], 'test-dataset.zip', {
        type: 'application/zip',
      });
      const dataset = await datasetService.uploadDataset(file);
      expect(dataset).toBeDefined();
      expect(dataset.name).toBe('test-dataset.zip');
      expect(dataset.path).toContain('uploaded');
    });

    it('should throw error for empty file upload', async () => {
      const file = new File([], 'empty.zip', { type: 'application/zip' });
      await expect(datasetService.uploadDataset(file)).rejects.toThrow(ApiError);
    });
  });

  describe('TrainingService', () => {
    it('should start training job', async () => {
      const config = {
        modelId: '1',
        trainingDataset: 'dataset-1',
        validationDataset: 'dataset-2',
        algorithm: 'adam',
        instanceType: 'ml.m5.large',
        hyperparameters: { learning_rate: 0.001 },
      };
      const job = await trainingService.startTraining(config);
      expect(job).toBeDefined();
      expect(job.id).toBeDefined();
      expect(job.name).toBe('Model Training');
      expect(job.status).toBe('running');
    });

    it('should throw error for invalid training config', async () => {
      const config = {
        modelId: '',
        trainingDataset: '',
        validationDataset: '',
        algorithm: '',
        instanceType: '',
        hyperparameters: {},
      };
      await expect(trainingService.startTraining(config)).rejects.toThrow(ApiError);
    });
  });

  describe('ValidationService', () => {
    it('should run validation', async () => {
      const result = await validationService.runValidation('1');
      expect(result).toBeDefined();
      expect(result.classes).toBeDefined();
      expect(result.metrics).toBeDefined();
      expect(result.pretrainedMatrix).toBeDefined();
      expect(result.fineTunedMatrix).toBeDefined();
      expect(result.pretrainedAccuracy).toBeGreaterThan(0);
      expect(result.fineTunedAccuracy).toBeGreaterThan(0);
    });
  });

  describe('CompilationService', () => {
    it('should start compilation job', async () => {
      const job = await compilationService.startCompilation('1');
      expect(job).toBeDefined();
      expect(job.id).toBeDefined();
      expect(job.name).toBe('Model Compilation');
      expect(job.status).toBe('running');
    });
  });

  describe('ProfilingService', () => {
    it('should start profiling job', async () => {
      const job = await profilingService.startProfiling('1');
      expect(job).toBeDefined();
      expect(job.id).toBeDefined();
      expect(job.name).toBe('Model Profiling');
      expect(job.status).toBe('running');
    });
  });

  describe('InferenceService', () => {
    it('should start inference job', async () => {
      const job = await inferenceService.startInference('1', 'test-input.jpg');
      expect(job).toBeDefined();
      expect(job.id).toBeDefined();
      expect(job.name).toBe('Model Inference');
      expect(job.status).toBe('running');
    });

    it('should throw error for missing input data', async () => {
      await expect(inferenceService.startInference('1', '')).rejects.toThrow(
        ApiError
      );
    });
  });

  describe('DownloadService', () => {
    it('should get artifacts', async () => {
      const artifacts = await downloadService.getArtifacts('1');
      expect(artifacts).toBeDefined();
      expect(artifacts.length).toBeGreaterThan(0);
      expect(artifacts[0]).toHaveProperty('id');
      expect(artifacts[0]).toHaveProperty('title');
      expect(artifacts[0]).toHaveProperty('platform');
      expect(artifacts[0]).toHaveProperty('type');
      expect(artifacts[0]).toHaveProperty('location');
    });

    it('should download artifact', async () => {
      const blob = await downloadService.downloadArtifact('artifact-1');
      expect(blob).toBeDefined();
      expect(blob).toBeInstanceOf(Blob);
    });
  });
});
