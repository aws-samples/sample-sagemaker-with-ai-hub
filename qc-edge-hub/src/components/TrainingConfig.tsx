import React from 'react';
import type { Dataset } from '../types';
import { Select } from './Select';

interface TrainingConfigProps {
  trainingDataset: Dataset | null;
  validationDataset: Dataset | null;
  algorithm: string;
  algorithms: string[];
  instanceType: string;
  instanceTypes: string[];
  onAlgorithmChange: (algorithm: string) => void;
  onInstanceTypeChange: (instanceType: string) => void;
}

/**
 * TrainingConfig component for displaying selected datasets and configuring training parameters
 */
export const TrainingConfig: React.FC<TrainingConfigProps> = ({
  algorithm,
  algorithms,
  instanceType,
  instanceTypes,
  onAlgorithmChange,
  onInstanceTypeChange,
}) => {
  return (
    <div className="space-y-4">
      {/* Instance Type and Algorithm Selection - Compact Single Row */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Instance Type Selection */}
          <div className="flex items-center gap-4">
            <label htmlFor="instance-type" className="text-base font-medium text-gray-200 whitespace-nowrap">
              Instance Type
            </label>
            <Select
              id="instance-type"
              value={instanceType}
              onChange={(e) => onInstanceTypeChange(e.target.value)}
              wrapperClassName="w-48"
              aria-label="Instance Type"
              options={instanceTypes.map((type) => ({
                value: type,
                label: type,
              }))}
            />
          </div>

          {/* Algorithm Selection */}
          <div className="flex items-center gap-4">
            <label htmlFor="algorithm" className="text-base font-medium text-gray-200 whitespace-nowrap">
              Training Algorithm
            </label>
            <Select
              id="algorithm"
              value={algorithm}
              onChange={(e) => onAlgorithmChange(e.target.value)}
              wrapperClassName="w-48"
              aria-label="Training Algorithm"
              options={[
                { value: '', label: 'Select an algorithm...' },
                ...algorithms.map((alg) => ({
                  value: alg,
                  label: alg,
                })),
              ]}
            />
          </div>
        </div>
      </div>


    </div>
  );
};
