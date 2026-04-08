// ============================================================================
// Core Data Models
// ============================================================================

/**
 * Represents an AI/ML model available through Qualcomm AI Hub or other sources
 */
export interface Model {
  id: string;
  name: string;
  type: string;
  creator: string;
  profileStatus?: string;
  description?: string;
  url?: string;
}

/**
 * Represents a configuration parameter for model training
 */
export interface Parameter {
  name: string;
  value: string | number;
  type: 'text' | 'number' | 'dropdown';
  options?: string[];
}

/**
 * Represents a dataset used for training, validation, or inference
 */
export interface Dataset {
  id: string;
  name: string;
  path: string;
  size?: number;
  type?: string;
}

/**
 * Represents a background job for model operations
 */
export interface Job {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  resultUrl?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Configuration for model training
 */
export interface TrainingConfig {
  modelId: string;
  trainingDataset: string;
  validationDataset: string;
  algorithm: string;
  instanceType: string;
  hyperparameters: Record<string, unknown>;
}

/**
 * Metrics for a single class in validation results
 */
export interface ClassMetrics {
  className: string;
  precision: number;
  recall: number;
  f1Score: number;
}

/**
 * Results from model validation
 */
export interface ValidationResult {
  classes: string[];
  metrics: ClassMetrics[];
  pretrainedMatrix: number[][];
  fineTunedMatrix: number[][];
  pretrainedAccuracy: number;
  fineTunedAccuracy: number;
}

/**
 * Results from model profiling
 */
export interface ProfilingResult {
  jobId: string;
  inferenceTime: number;
  charts: ChartData[];
}

/**
 * Chart data for profiling visualizations
 */
export interface ChartData {
  type: string;
  data: unknown;
  labels?: string[];
}

/**
 * Results from model inference
 */
export interface InferenceResult {
  input: string;
  output: string;
  timestamp: string;
}

/**
 * Downloadable artifact (model, dataset, etc.)
 */
export interface Artifact {
  id: string;
  title: string;
  platform: string;
  type: 'dataset' | 'model';
  location: string;
}

// ============================================================================
// Workflow State Types
// ============================================================================

/**
 * Workflow step identifiers
 */
export type WorkflowStep =
  | 'landing'
  | 'select-model'
  | 'define-hyperparameters'
  | 'discover-dataset'
  | 'fine-tune'
  | 'validation'
  | 'compile'
  | 'profile'
  | 'inference'
  | 'download';

/**
 * Complete workflow state
 */
export interface WorkflowState {
  currentStep: WorkflowStep;
  completedSteps: WorkflowStep[];
  selectedModel: Model | null;
  hyperparameters: Record<string, unknown>;
  selectedDatasets: {
    training: Dataset | null;
    validation: Dataset | null;
  };
  jobs: {
    training: Job | null;
    compilation: Job | null;
    profiling: Job | null;
    inference: Job | null;
  };
  validationResults: ValidationResult | null;
}

/**
 * UI state for managing loading, errors, and pagination
 */
export interface UIState {
  isLoading: boolean;
  error: string | null;
  activeFilter: string;
  currentPage: number;
  itemsPerPage: number;
}

// ============================================================================
// API Service Interfaces
// ============================================================================

/**
 * Service for managing AI models
 */
export interface ModelService {
  /**
   * Get all available models with optional filtering
   */
  getModels(filter?: string): Promise<Model[]>;

  /**
   * Get details for a specific model
   */
  getModelById(id: string): Promise<Model>;

  /**
   * Get model parameters/hyperparameters
   */
  getModelParameters(modelId: string): Promise<Parameter[]>;
}

/**
 * Service for managing datasets
 */
export interface DatasetService {
  /**
   * Get available datasets
   */
  getDatasets(): Promise<Dataset[]>;

  /**
   * Upload a new dataset
   */
  uploadDataset(file: File): Promise<Dataset>;

  /**
   * Get dataset details
   */
  getDatasetById(id: string): Promise<Dataset>;
}

/**
 * Service for model training operations
 */
export interface TrainingService {
  /**
   * Start training job
   */
  startTraining(config: TrainingConfig): Promise<Job>;

  /**
   * Get training job status
   */
  getTrainingStatus(jobId: string): Promise<Job>;
}

/**
 * Service for model validation
 */
export interface ValidationService {
  /**
   * Run validation
   */
  runValidation(modelId: string): Promise<ValidationResult>;
}

/**
 * Service for model compilation
 */
export interface CompilationService {
  /**
   * Start compilation job
   */
  startCompilation(modelId: string): Promise<Job>;

  /**
   * Get compilation status
   */
  getCompilationStatus(jobId: string): Promise<Job>;
}

/**
 * Service for model profiling
 */
export interface ProfilingService {
  /**
   * Start profiling job
   */
  startProfiling(modelId: string): Promise<Job>;

  /**
   * Get profiling status
   */
  getProfilingStatus(jobId: string): Promise<Job>;

  /**
   * Get profiling results
   */
  getProfilingResults(jobId: string): Promise<ProfilingResult>;
}

/**
 * Service for model inference
 */
export interface InferenceService {
  /**
   * Start inference job
   */
  startInference(modelId: string, inputData: string): Promise<Job>;

  /**
   * Get inference status
   */
  getInferenceStatus(jobId: string): Promise<Job>;

  /**
   * Get inference results
   */
  getInferenceResults(jobId: string): Promise<InferenceResult>;
}

/**
 * Service for downloading artifacts
 */
export interface DownloadService {
  /**
   * Get available artifacts
   */
  getArtifacts(modelId: string): Promise<Artifact[]>;

  /**
   * Download artifact
   */
  downloadArtifact(artifactId: string): Promise<Blob>;
}

/**
 * Standard error response from API
 */
export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ============================================================================
// Routing Types
// ============================================================================

/**
 * Route configuration
 */
export interface RouteConfig {
  path: string;
  step: WorkflowStep;
  requiresModel?: boolean;
  requiresHyperparameters?: boolean;
  requiresDataset?: boolean;
  requiresTraining?: boolean;
  requiresValidation?: boolean;
  requiresCompilation?: boolean;
  requiresProfiling?: boolean;
  requiresInference?: boolean;
}

/**
 * Navigation item for sidebar
 */
export interface NavigationItem {
  label: string;
  path: string;
  step: WorkflowStep;
  icon?: string;
}
