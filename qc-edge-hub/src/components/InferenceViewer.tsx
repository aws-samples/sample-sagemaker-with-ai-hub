import React from 'react';
import type { InferenceResult } from '../types';

interface InferenceViewerProps {
  result: InferenceResult;
}

/**
 * InferenceViewer component displays inference results including input and output
 */
export const InferenceViewer: React.FC<InferenceViewerProps> = ({ result }) => {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
      <h3 className="text-lg font-medium text-gray-200 mb-4">Inference Results</h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div>
          <h4 className="text-base font-medium text-gray-300 mb-3">Input</h4>
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
            {result.input.startsWith('data:image') || result.input.startsWith('http') ? (
              <img
                src={result.input}
                alt="Input"
                className="w-full h-auto rounded"
              />
            ) : (
              <div className="text-gray-400 text-sm font-mono whitespace-pre-wrap break-all">
                {result.input}
              </div>
            )}
          </div>
        </div>

        {/* Output Section */}
        <div>
          <h4 className="text-base font-medium text-gray-300 mb-3">Prediction Output</h4>
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
            <div className="text-gray-200 text-sm font-mono whitespace-pre-wrap break-all">
              {result.output}
            </div>
          </div>
          <div className="mt-2 text-xs text-gray-400">
            Timestamp: {new Date(result.timestamp).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
};
