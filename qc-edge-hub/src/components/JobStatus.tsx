import React, { useState, useEffect, useRef } from 'react';
import type { Job } from '../types';

interface JobStatusProps {
  job: Job;
  showMetadata?: boolean;
  showResultUrl?: boolean;
}

/**
 * JobStatus component displays job information including status, timestamps, and results
 */
export const JobStatus: React.FC<JobStatusProps> = ({ job, showMetadata = true, showResultUrl = true }) => {
  const [progress, setProgress] = useState(0);
  const startTimeRef = useRef<number | null>(null);

  // Animate progress for running jobs
  useEffect(() => {
    if (job.status !== 'running') {
      startTimeRef.current = null;
      setProgress(0);
      return;
    }

    if (!startTimeRef.current) {
      startTimeRef.current = Date.now();
    }

    const duration = 3000; // 3 seconds

    const progressInterval = setInterval(() => {
      if (startTimeRef.current) {
        const elapsed = Date.now() - startTimeRef.current;
        const newProgress = Math.min((elapsed / duration) * 100, 100);
        setProgress(newProgress);

        if (newProgress >= 100) {
          clearInterval(progressInterval);
        }
      }
    }, 50); // Update every 50ms for smooth animation

    return () => clearInterval(progressInterval);
  }, [job.status, job.id]);

  const getStatusColor = (status: Job['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400';
      case 'failed':
        return 'bg-red-500/20 text-red-400';
      case 'running':
        return 'bg-blue-500/20 text-blue-400';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusLabel = (status: Job['status']) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'failed':
        return 'Failed';
      case 'running':
        return 'Running';
      case 'pending':
        return 'Pending';
      default:
        return status;
    }
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-3">
      <div className="flex items-center gap-8 text-sm">
        {/* Job Status Label */}
        <span className="text-base font-medium text-gray-200 whitespace-nowrap">Job Status:</span>

        {/* Job Name */}
        <div className="flex items-center gap-2">
          <span className="text-gray-400">Job:</span>
          <span className="text-gray-200 font-medium">{job.name}</span>
        </div>

        {/* Status */}
        <div className="flex items-center gap-2">
          <span className="text-gray-400">Status:</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}
          >
            {getStatusLabel(job.status)}
          </span>
        </div>

        {/* Job ID */}
        {showMetadata && (
          <div className="flex items-center gap-2">
            <span className="text-gray-400">ID:</span>
            <span className="text-gray-200 font-mono text-xs">{job.id}</span>
          </div>
        )}

        {/* Created At */}
        <div className="flex items-center gap-2">
          <span className="text-gray-400">Started:</span>
          <span className="text-gray-200 text-xs">{new Date(job.createdAt).toLocaleString()}</span>
        </div>

        {/* Completed At */}
        {job.completedAt && (
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Completed:</span>
            <span className="text-gray-200 text-xs">{new Date(job.completedAt).toLocaleString()}</span>
          </div>
        )}

        {/* Result URL */}
        {showResultUrl && job.resultUrl && (
          <div className="flex items-center gap-2">
            <a
              href={job.resultUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-500 hover:text-orange-400 underline text-xs"
            >
              View Result
            </a>
          </div>
        )}

        {/* Running Progress Indicator */}
        {job.status === 'running' && (
          <div className="flex-1 min-w-[100px] flex items-center gap-2">
            <div className="flex-1 bg-gray-700 rounded-full h-1.5">
              <div 
                className="bg-orange-500 h-1.5 rounded-full transition-all duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-400 whitespace-nowrap">{Math.round(progress)}%</span>
          </div>
        )}
      </div>

      {/* Metadata - Keep on separate lines if present */}
      {showMetadata && job.metadata && Object.keys(job.metadata).length > 0 && (
        <div className="pt-2 border-t border-gray-700 mt-2">
          <div className="text-xs text-gray-400 mb-1">Additional Information:</div>
          <div className="flex flex-wrap gap-4 text-xs">
            {Object.entries(job.metadata).map(([key, value]) => (
              <div key={key} className="flex items-center gap-2">
                <span className="text-gray-400 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}:
                </span>
                <span className="text-gray-200">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
