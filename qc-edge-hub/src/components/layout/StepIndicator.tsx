import type { WorkflowStep } from '../../types';

interface StepIndicatorProps {
  label: string;
  step: WorkflowStep;
  isActive: boolean;
  isCompleted: boolean;
  canNavigate: boolean;
  onClick: () => void;
}

/**
 * StepIndicator displays an individual workflow step with visual state indicators
 */
export function StepIndicator({
  label,
  step,
  isActive,
  isCompleted,
  canNavigate,
  onClick,
}: StepIndicatorProps) {
  const handleClick = () => {
    if (canNavigate) {
      onClick();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (canNavigate && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <button
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={!canNavigate}
      className={`
        relative flex flex-col items-center justify-center gap-1 rounded-lg font-medium transition-all duration-300
        w-[90px] h-16 text-xs
        focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-gray-950
        ${
          isActive
            ? 'bg-orange-500 text-white shadow-lg scale-110'
            : canNavigate
              ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white hover:scale-105 hover:shadow-md scale-95'
              : 'bg-gray-900 text-gray-600 cursor-not-allowed opacity-60 scale-95'
        }
      `}
      aria-current={isActive ? 'step' : undefined}
      aria-disabled={!canNavigate}
      data-testid={`step-indicator-${step}`}
    >
      {/* Checkmark Icon for Completed Steps (with circle placeholder) - Top Right Corner - Not shown for download step */}
      {step !== 'download' && (
        <div className={`absolute top-1 right-1 flex items-center justify-center ${isActive ? 'w-4 h-4' : 'w-3.5 h-3.5'}`}>
          {isCompleted ? (
            <svg
              className={`transition-all duration-300 ${isActive ? 'w-4 h-4 text-white' : 'w-3.5 h-3.5 text-green-400'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Completed"
              data-testid={`checkmark-${step}`}
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <div 
              className={`rounded-full border-2 transition-all duration-300 ${
                isActive 
                  ? 'w-4 h-4 border-white/40' 
                  : 'w-3.5 h-3.5 border-gray-600'
              }`}
            />
          )}
        </div>
      )}

      {/* Step Label */}
      <span className="whitespace-pre-line text-center leading-tight">{label}</span>
    </button>
  );
}
