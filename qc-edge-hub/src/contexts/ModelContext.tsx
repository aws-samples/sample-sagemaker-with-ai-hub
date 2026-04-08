import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Model } from '../types';

interface ModelContextType {
  selectedModel: Model | null;
  setSelectedModel: (model: Model | null) => void;
}

const ModelContext = createContext<ModelContextType | undefined>(undefined);

const MODEL_STORAGE_KEY = 'qc-edge-hub-selected-model';

export function ModelProvider({ children }: { children: React.ReactNode }) {
  const [selectedModel, setSelectedModelState] = useState<Model | null>(() => {
    // Load from localStorage on initialization
    const stored = localStorage.getItem(MODEL_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored) as Model;
      } catch {
        return null;
      }
    }
    return null;
  });

  const setSelectedModel = (model: Model | null) => {
    setSelectedModelState(model);
    // Persist to localStorage
    if (model) {
      localStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify(model));
    } else {
      localStorage.removeItem(MODEL_STORAGE_KEY);
    }
  };

  // Sync with localStorage changes from other tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === MODEL_STORAGE_KEY) {
        if (e.newValue) {
          try {
            setSelectedModelState(JSON.parse(e.newValue) as Model);
          } catch {
            setSelectedModelState(null);
          }
        } else {
          setSelectedModelState(null);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <ModelContext.Provider value={{ selectedModel, setSelectedModel }}>
      {children}
    </ModelContext.Provider>
  );
}

export function useModel() {
  const context = useContext(ModelContext);
  if (context === undefined) {
    throw new Error('useModel must be used within a ModelProvider');
  }
  return context;
}
