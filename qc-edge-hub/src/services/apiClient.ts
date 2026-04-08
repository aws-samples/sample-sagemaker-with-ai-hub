import type { ErrorResponse } from '../types';

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  public code: string;
  public details?: Record<string, unknown>;

  constructor(code: string, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }
}

/**
 * Base API client with error handling
 */
export class ApiClient {
  /**
   * Simulate network delay for realistic mock behavior
   */
  private async simulateDelay(ms: number = 300): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Handle API errors and convert to ApiError
   */
  private handleError(error: unknown): never {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error) {
      throw new ApiError('UNKNOWN_ERROR', error.message);
    }

    throw new ApiError('UNKNOWN_ERROR', 'An unknown error occurred');
  }

  /**
   * Make a GET request
   */
  protected async get<T>(_endpoint: string): Promise<T> {
    try {
      await this.simulateDelay();
      // In a real implementation, this would use fetch or axios
      // For now, this is a placeholder that will be overridden by mock services
      throw new ApiError('NOT_IMPLEMENTED', 'API client not implemented');
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Make a POST request
   */
  protected async post<T>(_endpoint: string, _data?: unknown): Promise<T> {
    try {
      await this.simulateDelay();
      // In a real implementation, this would use fetch or axios
      throw new ApiError('NOT_IMPLEMENTED', 'API client not implemented');
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Make a PUT request
   */
  protected async put<T>(_endpoint: string, _data?: unknown): Promise<T> {
    try {
      await this.simulateDelay();
      // In a real implementation, this would use fetch or axios
      throw new ApiError('NOT_IMPLEMENTED', 'API client not implemented');
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Make a DELETE request
   */
  protected async delete<T>(_endpoint: string): Promise<T> {
    try {
      await this.simulateDelay();
      // In a real implementation, this would use fetch or axios
      throw new ApiError('NOT_IMPLEMENTED', 'API client not implemented');
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Create an error response
   */
  protected createErrorResponse(
    code: string,
    message: string,
    details?: Record<string, unknown>
  ): ErrorResponse {
    return {
      error: {
        code,
        message,
        details,
      },
    };
  }
}
