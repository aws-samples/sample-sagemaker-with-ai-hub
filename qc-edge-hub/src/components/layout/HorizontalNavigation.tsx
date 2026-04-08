import { useState } from 'react';
import { useWorkflow } from '../../contexts/WorkflowContext';
import type { WorkflowStep, NavigationItem } from '../../types';
import { ConfirmModal } from '../ConfirmModal';
import { StepIndicator } from './StepIndicator';

const navigationItems: NavigationItem[] = [
  {
    label: 'Select\nModel',
    path: '/select-model',
    step: 'select-model',
  },
  {
    label: 'Select\nDataset',
    path: '/discover-dataset',
    step: 'discover-dataset',
  },
  {
    label: 'Fine-Tune\nModel',
    path: '/fine-tune',
    step: 'fine-tune',
  },
  {
    label: 'Validate\nFine-Tuned Model',
    path: '/validation',
    step: 'validation',
  },
  {
    label: 'Compile\nFine-Tuned Model',
    path: '/compile',
    step: 'compile',
  },
  {
    label: 'Profile\nCompiled Model',
    path: '/profile',
    step: 'profile',
  },
  {
    label: 'Run Inference\non Device',
    path: '/inference',
    step: 'inference',
  },
  {
    label: 'Download\nModels',
    path: '/download',
    step: 'download',
  },
];

interface HorizontalNavigationProps {
  className?: string;
}

/**
 * HorizontalNavigation displays the workflow steps horizontally across the top of the page
 */
export function HorizontalNavigation({ className = '' }: HorizontalNavigationProps) {
  const { currentStep, isStepCompleted, canNavigateToStep, setCurrentStep, resetWorkflow } =
    useWorkflow();
  const [showResetModal, setShowResetModal] = useState(false);

  const handleNavigate = (step: WorkflowStep) => {
    if (canNavigateToStep(step)) {
      setCurrentStep(step);
    }
  };

  const handleResetClick = () => {
    setShowResetModal(true);
  };

  const handleResetConfirm = () => {
    // Clear all localStorage
    localStorage.clear();
    // Reset workflow
    resetWorkflow();
    // Reload the page to ensure clean state
    window.location.reload();
  };

  const handleResetCancel = () => {
    setShowResetModal(false);
  };

  return (
    <nav
      className={`bg-gray-950 border-b border-gray-800 ${className}`}
      aria-label="Workflow navigation"
    >
      <div className="max-w-7xl mx-auto px-6 py-4">
        {/* Title Section with Restart Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1"></div>
          <div className="text-center flex-1">
            <h1 className="text-2xl font-bold text-white whitespace-nowrap">Amazon SageMaker to Edge Deployment Demo</h1>
            <p className="text-sm text-gray-400 mt-1">
              Fine-tune, optimize, and deploy AI models for edge devices
            </p>
          </div>
          <div className="flex-1 flex justify-end">
            <button
              onClick={handleResetClick}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all
                bg-gray-800 text-gray-300 hover:bg-yellow-900/30 hover:text-yellow-400 hover:border-yellow-500
                border border-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-950"
              aria-label="Restart session"
              data-testid="restart-button"
            >
              <div className="flex items-center space-x-2">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                <span>Restart Session</span>
              </div>
            </button>
          </div>
        </div>

        {/* Workflow Steps - Fixed height container to prevent layout shift */}
        <div className="flex items-center justify-center gap-2 flex-wrap min-h-[60px]">
          {navigationItems.map((item, index) => {
            const isActive = currentStep === item.step;
            const isCompleted = isStepCompleted(item.step);
            const canNavigate = canNavigateToStep(item.step);

            return (
              <div key={item.step} className="flex items-center">
                <StepIndicator
                  label={item.label}
                  step={item.step}
                  isActive={isActive}
                  isCompleted={isCompleted}
                  canNavigate={canNavigate}
                  onClick={() => handleNavigate(item.step)}
                />
                {/* Arrow between steps (except after last step) */}
                {index < navigationItems.length - 1 && (
                  <svg
                    className="w-4 h-4 mx-1 text-gray-600 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={showResetModal}
        title="Restart Session"
        message="Are you sure you want to restart the session? All progress will be lost and cannot be recovered."
        confirmText="Restart"
        cancelText="Cancel"
        variant="warning"
        onConfirm={handleResetConfirm}
        onCancel={handleResetCancel}
      />
    </nav>
  );
}
