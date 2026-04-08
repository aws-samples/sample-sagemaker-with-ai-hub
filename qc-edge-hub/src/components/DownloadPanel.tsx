import React, { useState } from 'react';
import { Button } from './Button';
import type { Artifact } from '../types';

interface DownloadPanelProps {
  artifacts: Artifact[];
  onDownload: (artifactId: string) => void;
}

/**
 * DownloadPanel component displays available artifacts with expandable sections
 */
export const DownloadPanel: React.FC<DownloadPanelProps> = ({ artifacts, onDownload }) => {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const toggleSection = (artifactId: string) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(artifactId)) {
        newSet.delete(artifactId);
      } else {
        newSet.add(artifactId);
      }
      return newSet;
    });
  };

  const handleDownload = (artifactId: string) => {
    onDownload(artifactId);
  };

  if (artifacts.length === 0) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <p className="text-gray-400 text-center">No artifacts available for download</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {artifacts.map((artifact) => {
        const isExpanded = expandedSections.has(artifact.id);

        return (
          <div
            key={artifact.id}
            className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden"
          >
            {/* Header */}
            <div
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-750 transition-colors"
              onClick={() => toggleSection(artifact.id)}
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div className="bg-gray-700 rounded-full p-2">
                    {artifact.type === 'model' ? (
                      <svg
                        className="w-5 h-5 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-5 h-5 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"
                        />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-medium text-gray-200">{artifact.title}</h3>
                    <p className="text-sm text-gray-400">{artifact.platform}</p>
                  </div>
                </div>
              </div>

              {/* Expand/Collapse Icon */}
              <div className="ml-4">
                <svg
                  className={`w-5 h-5 text-gray-400 transition-transform ${
                    isExpanded ? 'transform rotate-180' : ''
                  }`}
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
              </div>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
              <div className="border-t border-gray-700 p-4 bg-gray-850">
                <div className="space-y-3">
                  {/* File Location */}
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Location:</div>
                    <div className="text-sm text-gray-200 font-mono bg-gray-900 p-2 rounded border border-gray-700">
                      {artifact.location}
                    </div>
                  </div>

                  {/* Type Badge */}
                  <div>
                    <span className="inline-block px-2 py-1 text-xs font-medium rounded bg-orange-500/20 text-orange-400">
                      {artifact.type.toUpperCase()}
                    </span>
                  </div>

                  {/* Download Button */}
                  <div className="pt-2">
                    <Button
                      onClick={() => handleDownload(artifact.id)}
                      size="sm"
                      variant="secondary"
                    >
                      <svg
                        className="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        />
                      </svg>
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
