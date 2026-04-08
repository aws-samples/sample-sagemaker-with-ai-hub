import { useState, useEffect } from 'react';
import { ModelHeader, DownloadPanel, PlatformLogo } from '../components';
import { useModel } from '../contexts/ModelContext';
import { downloadService } from '../services/downloadService';
import type { Artifact } from '../types';

export function Download() {
  const { selectedModel } = useModel();
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Fetch artifacts when component mounts
  useEffect(() => {
    const fetchArtifacts = async () => {
      if (!selectedModel) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const data = await downloadService.getArtifacts(selectedModel.id);
        setArtifacts(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch artifacts');
      } finally {
        setIsLoading(false);
      }
    };

    fetchArtifacts();
  }, [selectedModel]);

  const handleDownload = async (artifactId: string) => {
    try {
      setDownloadingId(artifactId);
      setError(null);

      // Get the artifact to find its location
      const artifact = artifacts.find((a) => a.id === artifactId);
      if (!artifact) {
        throw new Error('Artifact not found');
      }

      // Download the artifact
      const blob = await downloadService.downloadArtifact(artifactId);

      // Create a download link and trigger download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = artifact.location.split('/').pop() || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download artifact');
    } finally {
      setDownloadingId(null);
    }
  };

  if (!selectedModel) {
    return (
      <div>
        <div className="bg-yellow-900/20 border border-yellow-700 rounded-md p-4">
          <p className="text-yellow-400">No model selected. Please select a model first.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Download Models</h1>
          <p className="text-gray-400">Download your model and datasets</p>
        </div>
        <PlatformLogo platform="qualcomm" />
      </div>

      {/* Model Header */}
      <ModelHeader model={selectedModel} />

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-md p-4 mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          <p className="text-gray-400 mt-4">Loading artifacts...</p>
        </div>
      )}

      {/* Download Panel */}
      {!isLoading && artifacts.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-200 mb-4">Available Downloads</h2>
          <DownloadPanel artifacts={artifacts} onDownload={handleDownload} />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && artifacts.length === 0 && !error && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-12">
          <div className="text-center text-gray-500">
            <svg
              className="mx-auto h-16 w-16 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
              />
            </svg>
            <p className="text-lg">No artifacts available</p>
            <p className="text-sm mt-2">Complete the workflow to generate downloadable artifacts</p>
          </div>
        </div>
      )}

      {/* Downloading Indicator */}
      {downloadingId && (
        <div className="fixed bottom-4 right-4 bg-gray-800 border border-gray-700 rounded-lg p-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500"></div>
            <span className="text-gray-200">Downloading...</span>
          </div>
        </div>
      )}
    </div>
  );
}
