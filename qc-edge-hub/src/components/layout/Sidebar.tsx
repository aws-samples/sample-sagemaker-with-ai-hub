import { useState } from 'react';
import { useWorkflow } from '../../contexts/WorkflowContext';
import type { WorkflowStep, NavigationItem } from '../../types';
import { ConfirmModal } from '../ConfirmModal';

const navigationItems: NavigationItem[] = [
  {
    label: 'Select Model',
    path: '/select-model',
    step: 'select-model',
  },
  {
    label: 'Define Hyperparameters',
    path: '/define-hyperparameters',
    step: 'define-hyperparameters',
  },
  {
    label: 'Dataset (train & validation)',
    path: '/discover-dataset',
    step: 'discover-dataset',
  },
  {
    label: 'Fine-tune Model on Amazon SageMaker',
    path: '/fine-tune',
    step: 'fine-tune',
  },
  {
    label: 'Validation & Inference',
    path: '/validation',
    step: 'validation',
  },
  {
    label: 'Compile',
    path: '/compile',
    step: 'compile',
  },
  {
    label: 'Profile',
    path: '/profile',
    step: 'profile',
  },
  {
    label: 'Edge Inference',
    path: '/inference',
    step: 'inference',
  },
  {
    label: 'Download',
    path: '/download',
    step: 'download',
  },
];

/**
 * Sidebar displays the workflow navigation menu with step completion status
 */
export function Sidebar() {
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
    <aside className="fixed left-0 top-0 h-screen w-72 bg-gray-950 border-r border-gray-800 overflow-y-auto">
      {/* Logo/Header */}
      <div className="p-6 border-b border-gray-800 h-[104px] flex items-center">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-1">
            <svg
              className="w-5 h-5 text-orange-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Deployment Workflow</h2>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Fine-tune your model on AWS, then optimize and deploy at the edge with Qualcomm AI Hub
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="p-4 flex-1" aria-label="Workflow navigation">
        <ul className="space-y-1">
          {navigationItems.map((item) => {
            const isActive = currentStep === item.step;
            const isCompleted = isStepCompleted(item.step);
            const canNavigate = canNavigateToStep(item.step);

            return (
              <li key={item.step}>
                <button
                  onClick={() => handleNavigate(item.step)}
                  disabled={!canNavigate}
                  className={`
                    w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all
                    focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-gray-950
                    ${
                      isActive
                        ? 'bg-orange-500 text-white shadow-lg'
                        : canNavigate
                          ? 'text-gray-300 hover:bg-gray-800 hover:text-white'
                          : 'text-gray-600 cursor-not-allowed'
                    }
                  `}
                  aria-current={isActive ? 'page' : undefined}
                  aria-disabled={!canNavigate}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{item.label}</span>
                    {isCompleted && (
                      <svg
                        className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-green-400'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-label="Completed"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Restart Button */}
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleResetClick}
          className="w-full px-4 py-3 rounded-lg text-sm font-medium transition-all
            bg-gray-800 text-gray-300 hover:bg-yellow-900/30 hover:text-yellow-400 hover:border-yellow-500
            border border-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-950"
          aria-label="Restart session"
        >
          <div className="flex items-center justify-center space-x-2">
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
    </aside>
  );
}
