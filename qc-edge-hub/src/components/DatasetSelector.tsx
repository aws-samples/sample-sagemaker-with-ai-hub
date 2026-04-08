import React, { useState } from 'react';
import type { Dataset } from '../types';

interface DatasetSelectorProps {
  datasets: Dataset[];
  selectedDataset: Dataset | null;
  onSelect: (dataset: Dataset) => void;
  onUpload: (file: File) => void;
  isUploading?: boolean;
  uploadProgress?: number;
}

/**
 * DatasetSelector component for selecting existing datasets or uploading new ones
 */
export const DatasetSelector: React.FC<DatasetSelectorProps> = ({
  datasets,
  selectedDataset,
  onSelect,
  onUpload,
  isUploading = false,
  uploadProgress = 0,
}) => {
  const [expandedDatasets, setExpandedDatasets] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);

  const toggleExpanded = (datasetId: string) => {
    const newExpanded = new Set(expandedDatasets);
    if (newExpanded.has(datasetId)) {
      newExpanded.delete(datasetId);
    } else {
      newExpanded.add(datasetId);
    }
    setExpandedDatasets(newExpanded);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      onUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onUpload(files[0]);
    }
  };

  const formatSize = (bytes?: number): string => {
    if (!bytes) return 'Unknown size';
    const gb = bytes / (1024 * 1024 * 1024);
    const mb = bytes / (1024 * 1024);
    if (gb >= 1) {
      return `${gb.toFixed(2)} GB`;
    }
    return `${mb.toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Dataset List */}
      <div className="space-y-2">
        <h3 className="text-lg font-medium text-gray-200">Available Datasets</h3>
        <div className="space-y-2">
          {datasets.map((dataset) => {
            const isExpanded = expandedDatasets.has(dataset.id);
            const isSelected = selectedDataset?.id === dataset.id;

            return (
              <div
                key={dataset.id}
                className={`border rounded-lg transition-colors ${
                  isSelected
                    ? 'border-orange-500 bg-orange-500/10'
                    : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                }`}
              >
                <div
                  className="flex items-center justify-between p-4 cursor-pointer"
                  onClick={() => onSelect(dataset)}
                >
                  <div className="flex items-center space-x-3 flex-1">
                    <input
                      type="radio"
                      checked={isSelected}
                      onChange={() => onSelect(dataset)}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500 focus:ring-2"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-200">{dataset.name}</div>
                      <div className="text-sm text-gray-400">{dataset.path}</div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpanded(dataset.id);
                    }}
                    className="text-gray-400 hover:text-gray-200 transition-colors"
                  >
                    <svg
                      className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-0 border-t border-gray-700 mt-2">
                    <div className="grid grid-cols-2 gap-4 mt-3">
                      <div>
                        <div className="text-sm text-gray-400">Size</div>
                        <div className="text-gray-200">{formatSize(dataset.size)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">Type</div>
                        <div className="text-gray-200">{dataset.type || 'Unknown'}</div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-sm text-gray-400">Path</div>
                        <div className="text-gray-200 font-mono text-sm break-all">
                          {dataset.path}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Upload Section */}
      <div className="space-y-2">
        <h3 className="text-lg font-medium text-gray-200">Upload New Dataset</h3>
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging
              ? 'border-orange-500 bg-orange-500/10'
              : 'border-gray-700 bg-gray-800 hover:border-gray-600'
          }`}
        >
          {isUploading ? (
            <div className="space-y-3">
              <div className="text-gray-200">Uploading...</div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <div className="text-sm text-gray-400">{uploadProgress}%</div>
            </div>
          ) : (
            <>
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 48 48"
              >
                <path
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="mt-4 text-gray-200">
                <label htmlFor="file-upload" className="cursor-pointer">
                  <span className="text-orange-500 hover:text-orange-400">Upload a file</span>
                  <span className="text-gray-400"> or drag and drop</span>
                </label>
                <input
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  className="sr-only"
                  onChange={handleFileSelect}
                  disabled={isUploading}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2">ZIP, TAR, or folder up to 10GB</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
