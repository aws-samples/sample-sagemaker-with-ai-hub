import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ModelProvider, useModel } from './ModelContext';
import { WorkflowProvider, useWorkflow } from './WorkflowContext';
import { JobProvider, useJobs } from './JobContext';
import { ConfigProvider, useConfig } from './ConfigContext';
import type { Model, Job, Dataset } from '../types';

describe('Context Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('ModelContext', () => {
    it('should provide model state', () => {
      const { result } = renderHook(() => useModel(), {
        wrapper: ModelProvider,
      });

      expect(result.current.selectedModel).toBeNull();
    });

    it('should update selected model', () => {
      const { result } = renderHook(() => useModel(), {
        wrapper: ModelProvider,
      });

      const model: Model = {
        id: '1',
        name: 'Test Model',
        type: 'Image Classification',
        creator: 'Test Creator',
      };

      act(() => {
        result.current.setSelectedModel(model);
      });

      expect(result.current.selectedModel).toEqual(model);
    });

    it('should persist model to localStorage', () => {
      const { result } = renderHook(() => useModel(), {
        wrapper: ModelProvider,
      });

      const model: Model = {
        id: '1',
        name: 'Test Model',
        type: 'Image Classification',
        creator: 'Test Creator',
      };

      act(() => {
        result.current.setSelectedModel(model);
      });

      const stored = localStorage.getItem('qc-edge-hub-selected-model');
      expect(stored).toBeDefined();
      expect(JSON.parse(stored!)).toEqual(model);
    });

    it('should load model from localStorage on initialization', () => {
      const model: Model = {
        id: '1',
        name: 'Test Model',
        type: 'Image Classification',
        creator: 'Test Creator',
      };

      localStorage.setItem('qc-edge-hub-selected-model', JSON.stringify(model));

      const { result } = renderHook(() => useModel(), {
        wrapper: ModelProvider,
      });

      expect(result.current.selectedModel).toEqual(model);
    });

    it('should clear model from localStorage when set to null', () => {
      const { result } = renderHook(() => useModel(), {
        wrapper: ModelProvider,
      });

      const model: Model = {
        id: '1',
        name: 'Test Model',
        type: 'Image Classification',
        creator: 'Test Creator',
      };

      act(() => {
        result.current.setSelectedModel(model);
      });

      act(() => {
        result.current.setSelectedModel(null);
      });

      expect(result.current.selectedModel).toBeNull();
      expect(localStorage.getItem('qc-edge-hub-selected-model')).toBeNull();
    });
  });

  describe('WorkflowContext', () => {
    it('should provide workflow state', () => {
      const { result } = renderHook(() => useWorkflow(), {
        wrapper: WorkflowProvider,
      });

      expect(result.current.currentStep).toBe('landing');
      expect(result.current.completedSteps).toEqual([]);
    });

    it('should update current step', () => {
      const { result } = renderHook(() => useWorkflow(), {
        wrapper: WorkflowProvider,
      });

      act(() => {
        result.current.setCurrentStep('discover-dataset');
      });

      expect(result.current.currentStep).toBe('discover-dataset');
    });

    it('should mark step as completed', () => {
      const { result } = renderHook(() => useWorkflow(), {
        wrapper: WorkflowProvider,
      });

      act(() => {
        result.current.markStepCompleted('select-model');
      });

      expect(result.current.isStepCompleted('select-model')).toBe(true);
      expect(result.current.completedSteps).toContain('select-model');
    });

    it('should navigate to previous step', () => {
      const { result } = renderHook(() => useWorkflow(), {
        wrapper: WorkflowProvider,
      });

      act(() => {
        result.current.setCurrentStep('discover-dataset');
      });

      act(() => {
        result.current.goToPreviousStep();
      });

      expect(result.current.currentStep).toBe('select-model');
    });

    it('should reset workflow', () => {
      const { result } = renderHook(() => useWorkflow(), {
        wrapper: WorkflowProvider,
      });

      act(() => {
        result.current.setCurrentStep('compile');
        result.current.markStepCompleted('select-model');
        result.current.markStepCompleted('discover-dataset');
      });

      act(() => {
        result.current.resetWorkflow();
      });

      expect(result.current.currentStep).toBe('landing');
      expect(result.current.completedSteps).toEqual([]);
    });

    it('should persist workflow state to localStorage', () => {
      const { result } = renderHook(() => useWorkflow(), {
        wrapper: WorkflowProvider,
      });

      act(() => {
        result.current.setCurrentStep('compile');
        result.current.markStepCompleted('select-model');
      });

      const stored = localStorage.getItem('qc-edge-hub-workflow-state');
      expect(stored).toBeDefined();
      const parsed = JSON.parse(stored!);
      expect(parsed.currentStep).toBe('compile');
      expect(parsed.completedSteps).toContain('select-model');
    });
  });

  describe('JobContext', () => {
    it('should provide job state', () => {
      const { result } = renderHook(() => useJobs(), {
        wrapper: JobProvider,
      });

      expect(result.current.trainingJob).toBeNull();
      expect(result.current.compilationJob).toBeNull();
      expect(result.current.profilingJob).toBeNull();
      expect(result.current.inferenceJob).toBeNull();
    });

    it('should update training job', () => {
      const { result } = renderHook(() => useJobs(), {
        wrapper: JobProvider,
      });

      const job: Job = {
        id: 'job-1',
        name: 'Training Job',
        status: 'running',
        createdAt: new Date().toISOString(),
      };

      act(() => {
        result.current.setTrainingJob(job);
      });

      expect(result.current.trainingJob).toEqual(job);
    });

    it('should get job by id', () => {
      const { result } = renderHook(() => useJobs(), {
        wrapper: JobProvider,
      });

      const job: Job = {
        id: 'job-1',
        name: 'Training Job',
        status: 'running',
        createdAt: new Date().toISOString(),
      };

      act(() => {
        result.current.setTrainingJob(job);
      });

      expect(result.current.getJobById('job-1')).toEqual(job);
      expect(result.current.getJobById('non-existent')).toBeNull();
    });

    it('should update job status', () => {
      const { result } = renderHook(() => useJobs(), {
        wrapper: JobProvider,
      });

      const job: Job = {
        id: 'job-1',
        name: 'Training Job',
        status: 'running',
        createdAt: new Date().toISOString(),
      };

      act(() => {
        result.current.setTrainingJob(job);
      });

      act(() => {
        result.current.updateJobStatus('job-1', 'completed');
      });

      expect(result.current.trainingJob?.status).toBe('completed');
    });

    it('should clear all jobs', () => {
      const { result } = renderHook(() => useJobs(), {
        wrapper: JobProvider,
      });

      const job: Job = {
        id: 'job-1',
        name: 'Training Job',
        status: 'running',
        createdAt: new Date().toISOString(),
      };

      act(() => {
        result.current.setTrainingJob(job);
        result.current.setCompilationJob(job);
      });

      act(() => {
        result.current.clearAllJobs();
      });

      expect(result.current.trainingJob).toBeNull();
      expect(result.current.compilationJob).toBeNull();
    });
  });

  describe('ConfigContext', () => {
    it('should provide config state', () => {
      const { result } = renderHook(() => useConfig(), {
        wrapper: ConfigProvider,
      });

      expect(result.current.hyperparameters).toEqual({});
      expect(result.current.trainingDataset).toBeNull();
      expect(result.current.validationDataset).toBeNull();
      expect(result.current.trainingAlgorithm).toBe('adam');
    });

    it('should update hyperparameters', () => {
      const { result } = renderHook(() => useConfig(), {
        wrapper: ConfigProvider,
      });

      const params = { learning_rate: 0.001, batch_size: 32 };

      act(() => {
        result.current.setHyperparameters(params);
      });

      expect(result.current.hyperparameters).toEqual(params);
    });

    it('should update single hyperparameter', () => {
      const { result } = renderHook(() => useConfig(), {
        wrapper: ConfigProvider,
      });

      act(() => {
        result.current.updateHyperparameter('learning_rate', 0.001);
      });

      expect(result.current.hyperparameters.learning_rate).toBe(0.001);
    });

    it('should update training dataset', () => {
      const { result } = renderHook(() => useConfig(), {
        wrapper: ConfigProvider,
      });

      const dataset: Dataset = {
        id: '1',
        name: 'Training Dataset',
        path: '/datasets/train',
      };

      act(() => {
        result.current.setTrainingDataset(dataset);
      });

      expect(result.current.trainingDataset).toEqual(dataset);
    });

    it('should update training algorithm', () => {
      const { result } = renderHook(() => useConfig(), {
        wrapper: ConfigProvider,
      });

      act(() => {
        result.current.setTrainingAlgorithm('sgd');
      });

      expect(result.current.trainingAlgorithm).toBe('sgd');
    });

    it('should persist config to localStorage', () => {
      const { result } = renderHook(() => useConfig(), {
        wrapper: ConfigProvider,
      });

      act(() => {
        result.current.setHyperparameters({ learning_rate: 0.001 });
      });

      const stored = localStorage.getItem('qc-edge-hub-config');
      expect(stored).toBeDefined();
      const parsed = JSON.parse(stored!);
      expect(parsed.hyperparameters).toEqual({ learning_rate: 0.001 });
    });

    it('should clear config', () => {
      const { result } = renderHook(() => useConfig(), {
        wrapper: ConfigProvider,
      });

      act(() => {
        result.current.setHyperparameters({ learning_rate: 0.001 });
        result.current.setTrainingAlgorithm('sgd');
      });

      act(() => {
        result.current.clearConfig();
      });

      expect(result.current.hyperparameters).toEqual({});
      expect(result.current.trainingAlgorithm).toBe('adam');
      
      // Config should be persisted with default values, not removed
      const stored = localStorage.getItem('qc-edge-hub-config');
      expect(stored).toBeDefined();
      const parsed = JSON.parse(stored!);
      expect(parsed.hyperparameters).toEqual({});
      expect(parsed.trainingAlgorithm).toBe('adam');
    });
  });
});
