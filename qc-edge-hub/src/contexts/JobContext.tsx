import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { Job, ProfilingResult, InferenceResult, ValidationResult } from '../types';

interface JobContextType {
  trainingJob: Job | null;
  compilationJob: Job | null;
  profilingJob: Job | null;
  inferenceJob: Job | null;
  validationResults: ValidationResult | null;
  profilingResults: ProfilingResult | null;
  inferenceResults: InferenceResult | null;
  setTrainingJob: (job: Job | null) => void;
  setCompilationJob: (job: Job | null) => void;
  setProfilingJob: (job: Job | null) => void;
  setInferenceJob: (job: Job | null) => void;
  setValidationResults: (results: ValidationResult | null) => void;
  setProfilingResults: (results: ProfilingResult | null) => void;
  setInferenceResults: (results: InferenceResult | null) => void;
  updateJobStatus: (jobId: string, status: Job['status']) => void;
  getJobById: (jobId: string) => Job | null;
  clearAllJobs: () => void;
}

const JobContext = createContext<JobContextType | undefined>(undefined);

const JOBS_STORAGE_KEY = 'qc-edge-hub-jobs';

interface JobsState {
  trainingJob: Job | null;
  compilationJob: Job | null;
  profilingJob: Job | null;
  inferenceJob: Job | null;
  validationResults: ValidationResult | null;
  profilingResults: ProfilingResult | null;
  inferenceResults: InferenceResult | null;
}

export function JobProvider({ children }: { children: React.ReactNode }) {
  // Load jobs from localStorage on initialization
  const [trainingJob, setTrainingJobState] = useState<Job | null>(() => {
    const stored = localStorage.getItem(JOBS_STORAGE_KEY);
    if (stored) {
      try {
        const jobs = JSON.parse(stored) as JobsState;
        return jobs.trainingJob;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [compilationJob, setCompilationJobState] = useState<Job | null>(() => {
    const stored = localStorage.getItem(JOBS_STORAGE_KEY);
    if (stored) {
      try {
        const jobs = JSON.parse(stored) as JobsState;
        return jobs.compilationJob;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [profilingJob, setProfilingJobState] = useState<Job | null>(() => {
    const stored = localStorage.getItem(JOBS_STORAGE_KEY);
    if (stored) {
      try {
        const jobs = JSON.parse(stored) as JobsState;
        return jobs.profilingJob;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [inferenceJob, setInferenceJobState] = useState<Job | null>(() => {
    const stored = localStorage.getItem(JOBS_STORAGE_KEY);
    if (stored) {
      try {
        const jobs = JSON.parse(stored) as JobsState;
        return jobs.inferenceJob;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [profilingResults, setProfilingResultsState] = useState<ProfilingResult | null>(() => {
    const stored = localStorage.getItem(JOBS_STORAGE_KEY);
    if (stored) {
      try {
        const jobs = JSON.parse(stored) as JobsState;
        return jobs.profilingResults || null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [inferenceResults, setInferenceResultsState] = useState<InferenceResult | null>(() => {
    const stored = localStorage.getItem(JOBS_STORAGE_KEY);
    if (stored) {
      try {
        const jobs = JSON.parse(stored) as JobsState;
        return jobs.inferenceResults || null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [validationResults, setValidationResultsState] = useState<ValidationResult | null>(() => {
    const stored = localStorage.getItem(JOBS_STORAGE_KEY);
    if (stored) {
      try {
        const jobs = JSON.parse(stored) as JobsState;
        return jobs.validationResults || null;
      } catch {
        return null;
      }
    }
    return null;
  });

  // Persist jobs to localStorage whenever they change
  useEffect(() => {
    const jobsState: JobsState = {
      trainingJob,
      compilationJob,
      profilingJob,
      inferenceJob,
      validationResults,
      profilingResults,
      inferenceResults,
    };
    localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(jobsState));
  }, [trainingJob, compilationJob, profilingJob, inferenceJob, validationResults, profilingResults, inferenceResults]);

  // Wrapper functions to update state
  const setTrainingJob = useCallback((job: Job | null) => {
    setTrainingJobState(job);
  }, []);

  const setCompilationJob = useCallback((job: Job | null) => {
    setCompilationJobState(job);
  }, []);

  const setProfilingJob = useCallback((job: Job | null) => {
    setProfilingJobState(job);
  }, []);

  const setInferenceJob = useCallback((job: Job | null) => {
    setInferenceJobState(job);
  }, []);

  const setProfilingResults = useCallback((results: ProfilingResult | null) => {
    setProfilingResultsState(results);
  }, []);

  const setInferenceResults = useCallback((results: InferenceResult | null) => {
    setInferenceResultsState(results);
  }, []);

  const setValidationResults = useCallback((results: ValidationResult | null) => {
    setValidationResultsState(results);
  }, []);

  const updateJobStatus = useCallback(
    (jobId: string, status: Job['status']) => {
      const updateJob = (job: Job | null) => {
        if (job && job.id === jobId) {
          return { ...job, status };
        }
        return job;
      };

      setTrainingJobState((job) => updateJob(job));
      setCompilationJobState((job) => updateJob(job));
      setProfilingJobState((job) => updateJob(job));
      setInferenceJobState((job) => updateJob(job));
    },
    []
  );

  const getJobById = useCallback(
    (jobId: string): Job | null => {
      if (trainingJob?.id === jobId) return trainingJob;
      if (compilationJob?.id === jobId) return compilationJob;
      if (profilingJob?.id === jobId) return profilingJob;
      if (inferenceJob?.id === jobId) return inferenceJob;
      return null;
    },
    [trainingJob, compilationJob, profilingJob, inferenceJob]
  );

  const clearAllJobs = useCallback(() => {
    setTrainingJobState(null);
    setCompilationJobState(null);
    setProfilingJobState(null);
    setInferenceJobState(null);
    setValidationResultsState(null);
    setProfilingResultsState(null);
    setInferenceResultsState(null);
    localStorage.removeItem(JOBS_STORAGE_KEY);
  }, []);

  return (
    <JobContext.Provider
      value={{
        trainingJob,
        compilationJob,
        profilingJob,
        inferenceJob,
        validationResults,
        profilingResults,
        inferenceResults,
        setTrainingJob,
        setCompilationJob,
        setProfilingJob,
        setInferenceJob,
        setValidationResults,
        setProfilingResults,
        setInferenceResults,
        updateJobStatus,
        getJobById,
        clearAllJobs,
      }}
    >
      {children}
    </JobContext.Provider>
  );
}

export function useJobs() {
  const context = useContext(JobContext);
  if (context === undefined) {
    throw new Error('useJobs must be used within a JobProvider');
  }
  return context;
}
