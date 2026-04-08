import React, { useState, useEffect } from 'react';
import { DatasetSelector } from '../components/DatasetSelector';
import { datasetService } from '../services/datasetService';
import type { Dataset } from '../types';

/**
 * Test page for DatasetSelector component
 */
export const DatasetSelectorTest: React.FC = () => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDatasets();
  }, []);

  const loadDatasets = async () => {
    try {
      setIsLoading(true);
      const data = await datasetService.getDatasets();
      setDatasets(data);
    } catch (error) {
      console.error('Failed to load datasets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (dataset: Dataset) => {
    setSelectedDataset(dataset);
    console.log('Selected dataset:', dataset);
  };

  const handleUpload = async (file: File) => {
    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      const newDataset = await datasetService.uploadDataset(file);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      // Add the new dataset to the list
      setDatasets((prev) => [...prev, newDataset]);
      setSelectedDataset(newDataset);

      console.log('Uploaded dataset:', newDataset);

      // Reset upload state after a delay
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 1000);
    } catch (error) {
      console.error('Failed to upload dataset:', error);
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-100 mb-2">
            DatasetSelector Component Test
          </h1>
          <p className="text-gray-400">
            Test the dataset selection and upload functionality
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="text-gray-400">Loading datasets...</div>
          </div>
        ) : (
          <>
            <DatasetSelector
              datasets={datasets}
              selectedDataset={selectedDataset}
              onSelect={handleSelect}
              onUpload={handleUpload}
              isUploading={isUploading}
              uploadProgress={uploadProgress}
            />

            {/* Selected Dataset Info */}
            {selectedDataset && (
              <div className="mt-8 p-6 bg-gray-800 border border-gray-700 rounded-lg">
                <h3 className="text-lg font-medium text-gray-200 mb-4">
                  Selected Dataset
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex">
                    <span className="text-gray-400 w-24">ID:</span>
                    <span className="text-gray-200">{selectedDataset.id}</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-400 w-24">Name:</span>
                    <span className="text-gray-200">{selectedDataset.name}</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-400 w-24">Path:</span>
                    <span className="text-gray-200 font-mono">{selectedDataset.path}</span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-400 w-24">Size:</span>
                    <span className="text-gray-200">
                      {selectedDataset.size
                        ? `${(selectedDataset.size / (1024 * 1024 * 1024)).toFixed(2)} GB`
                        : 'Unknown'}
                    </span>
                  </div>
                  <div className="flex">
                    <span className="text-gray-400 w-24">Type:</span>
                    <span className="text-gray-200">{selectedDataset.type || 'Unknown'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="mt-8 p-6 bg-blue-900/20 border border-blue-700/50 rounded-lg">
              <h3 className="text-lg font-medium text-blue-300 mb-2">
                Test Instructions
              </h3>
              <ul className="space-y-2 text-sm text-blue-200">
                <li>• Click on a dataset to select it</li>
                <li>• Click the expand button (chevron) to see dataset details</li>
                <li>• Drag and drop a file onto the upload area</li>
                <li>• Or click "Upload a file" to select a file from your computer</li>
                <li>• Watch the upload progress indicator</li>
                <li>• Check the console for selection and upload events</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
