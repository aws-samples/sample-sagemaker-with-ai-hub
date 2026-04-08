import React, { createContext, useContext, useState, useEffect } from 'react';
import type { WorkflowStep } from '../types';

interface WorkflowContextType {
  currentStep: WorkflowStep;
  completedSteps: WorkflowStep[];
  setCurrentStep: (step: WorkflowStep) => void;
  markStepCompleted: (step: WorkflowStep) => void;
  isStepCompleted: (step: WorkflowStep) => boolean;
  canNavigateToStep: (step: WorkflowStep) => boolean;
  goToPreviousStep: () => void;
  resetWorkflow: () => void;
}

const WorkflowContext = createContext<WorkflowContextType | undefined>(undefined);

const WORKFLOW_STORAGE_KEY = 'qc-edge-hub-workflow-state';

const WORKFLOW_SEQUENCE: WorkflowStep[] = [
  'select-model',
  'discover-dataset',
  'fine-tune',
  'validation',
  'compile',
  'profile',
  'inference',
  'download',
];

interface WorkflowState {
  currentStep: WorkflowStep;
  completedSteps: WorkflowStep[];
}

export function WorkflowProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WorkflowState>(() => {
    // Load from localStorage on initialization
    const stored = localStorage.getItem(WORKFLOW_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored) as WorkflowState;
      } catch {
        return {
          currentStep: 'landing',
          completedSteps: [],
        };
      }
    }
    return {
      currentStep: 'landing',
      completedSteps: [],
    };
  });

  // Persist to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const setCurrentStep = (step: WorkflowStep) => {
    setState((prev) => ({ ...prev, currentStep: step }));
  };

  const markStepCompleted = (step: WorkflowStep) => {
    setState((prev) => {
      if (prev.completedSteps.includes(step)) {
        return prev;
      }
      return {
        ...prev,
        completedSteps: [...prev.completedSteps, step],
      };
    });
  };

  const isStepCompleted = (step: WorkflowStep): boolean => {
    return state.completedSteps.includes(step);
  };

  const canNavigateToStep = (step: WorkflowStep): boolean => {
    const stepIndex = WORKFLOW_SEQUENCE.indexOf(step);
    const currentIndex = WORKFLOW_SEQUENCE.indexOf(state.currentStep);

    // Can always navigate to current step or earlier
    if (stepIndex <= currentIndex) {
      return true;
    }

    // Can navigate to next step if current step is completed
    if (stepIndex === currentIndex + 1 && isStepCompleted(state.currentStep)) {
      return true;
    }

    // Can navigate to any completed step
    if (isStepCompleted(step)) {
      return true;
    }

    // Special case: Can navigate to Download if Inference is completed
    if (step === 'download' && isStepCompleted('inference')) {
      return true;
    }

    return false;
  };

  const goToPreviousStep = () => {
    const currentIndex = WORKFLOW_SEQUENCE.indexOf(state.currentStep);
    if (currentIndex > 0) {
      setCurrentStep(WORKFLOW_SEQUENCE[currentIndex - 1]);
    }
  };

  const resetWorkflow = () => {
    setState({
      currentStep: 'landing',
      completedSteps: [],
    });
    localStorage.removeItem(WORKFLOW_STORAGE_KEY);
  };

  return (
    <WorkflowContext.Provider
      value={{
        currentStep: state.currentStep,
        completedSteps: state.completedSteps,
        setCurrentStep,
        markStepCompleted,
        isStepCompleted,
        canNavigateToStep,
        goToPreviousStep,
        resetWorkflow,
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
}

export function useWorkflow() {
  const context = useContext(WorkflowContext);
  if (context === undefined) {
    throw new Error('useWorkflow must be used within a WorkflowProvider');
  }
  return context;
}
