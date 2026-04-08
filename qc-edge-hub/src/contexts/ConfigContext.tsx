import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Dataset, ValidationResult } from '../types';

interface ConfigContextType {
  hyperparameters: Record<string, unknown>;
  setHyperparameters: (params: Record<string, unknown>) => void;
  updateHyperparameter: (key: string, value: unknown) => void;
  trainingDataset: Dataset | null;
  setTrainingDataset: (dataset: Dataset | null) => void;
  validationDataset: Dataset | null;
  setValidationDataset: (dataset: Dataset | null) => void;
  trainingAlgorithm: string;
  setTrainingAlgorithm: (algorithm: string) => void;
  instanceType: string;
  setInstanceType: (instanceType: string) => void;
  validationResults: ValidationResult | null;
  setValidationResults: (results: ValidationResult | null) => void;
  clearConfig: () => void;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

const CONFIG_STORAGE_KEY = 'qc-edge-hub-config';

interface ConfigState {
  hyperparameters: Record<string, unknown>;
  trainingDataset: Dataset | null;
  validationDataset: Dataset | null;
  trainingAlgorithm: string;
  instanceType: string;
  validationResults: ValidationResult | null;
}

export function ConfigProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ConfigState>(() => {
    // Load from localStorage on initialization
    const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored) as ConfigState;
      } catch {
        return {
          hyperparameters: {},
          trainingDataset: null,
          validationDataset: null,
          trainingAlgorithm: 'adam',
          instanceType: '',
          validationResults: null,
        };
      }
    }
    return {
      hyperparameters: {},
      trainingDataset: null,
      validationDataset: null,
      trainingAlgorithm: 'adam',
      instanceType: '',
      validationResults: null,
    };
  });

  // Persist to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const setHyperparameters = (params: Record<string, unknown>) => {
    setState((prev) => ({ ...prev, hyperparameters: params }));
  };

  const updateHyperparameter = (key: string, value: unknown) => {
    setState((prev) => ({
      ...prev,
      hyperparameters: {
        ...prev.hyperparameters,
        [key]: value,
      },
    }));
  };

  const setTrainingDataset = (dataset: Dataset | null) => {
    setState((prev) => ({ ...prev, trainingDataset: dataset }));
  };

  const setValidationDataset = (dataset: Dataset | null) => {
    setState((prev) => ({ ...prev, validationDataset: dataset }));
  };

  const setTrainingAlgorithm = (algorithm: string) => {
    setState((prev) => ({ ...prev, trainingAlgorithm: algorithm }));
  };

  const setInstanceType = (instanceType: string) => {
    setState((prev) => ({ ...prev, instanceType }));
  };

  const setValidationResults = (results: ValidationResult | null) => {
    setState((prev) => ({ ...prev, validationResults: results }));
  };

  const clearConfig = () => {
    const clearedState = {
      hyperparameters: {},
      trainingDataset: null,
      validationDataset: null,
      trainingAlgorithm: 'adam',
      instanceType: '',
      validationResults: null,
    };
    setState(clearedState);
    // The useEffect will handle persisting the cleared state
  };

  return (
    <ConfigContext.Provider
      value={{
        hyperparameters: state.hyperparameters,
        setHyperparameters,
        updateHyperparameter,
        trainingDataset: state.trainingDataset,
        setTrainingDataset,
        validationDataset: state.validationDataset,
        setValidationDataset,
        trainingAlgorithm: state.trainingAlgorithm,
        setTrainingAlgorithm,
        instanceType: state.instanceType,
        setInstanceType,
        validationResults: state.validationResults,
        setValidationResults,
        clearConfig,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (context === undefined) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
}
