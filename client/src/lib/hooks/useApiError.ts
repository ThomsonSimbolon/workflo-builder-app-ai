'use client';

import { useEffect, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { addToast } from '@/lib/store/slices/uiSlice';

/**
 * API Error response interface
 */
export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

/**
 * Check if response is an API error
 */
export function isApiError(response: any): response is ApiError {
  return (
    response &&
    typeof response === 'object' &&
    response.success === false &&
    response.error &&
    typeof response.error.code === 'string' &&
    typeof response.error.message === 'string'
  );
}

/**
 * Network error codes that indicate connectivity issues
 */
const NETWORK_ERROR_CODES = [
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'ENETUNREACH',
  'ECONNRESET',
];

/**
 * Parse fetch error to human-readable message
 */
export function parseFetchError(error: any): string {
  // Network errors
  if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
    return 'Unable to connect to server. Please check your internet connection.';
  }

  // Network error codes
  if (NETWORK_ERROR_CODES.includes(error.code)) {
    return 'Network error. Please check your connection and try again.';
  }

  // Timeout
  if (error.name === 'AbortError') {
    return 'Request timed out. Please try again.';
  }

  // Unknown errors
  if (error.message) {
    return error.message;
  }

  return 'An unexpected error occurred.';
}

/**
 * API Error codes that should show toast notification
 */
const NOTIFIABLE_ERROR_CODES = [
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'RATE_LIMIT_EXCEEDED',
  'INTERNAL_ERROR',
];

/**
 * Global API error handler hook
 */
export function useApiErrorHandler() {
  const dispatch = useDispatch();

  const handleApiError = useCallback(
    (error: any, defaultMessage?: string) => {
      let message = defaultMessage || 'An error occurred';
      let type: 'error' | 'warning' | 'info' = 'error';

      if (isApiError(error)) {
        message = error.error.message;

        // Adjust toast type based on error code
        if (error.error.code === 'UNAUTHORIZED') {
          type = 'warning';
        } else if (error.error.code === 'RATE_LIMIT_EXCEEDED') {
          message += ' Please wait a moment before trying again.';
        }
      } else if (error.response?.data) {
        // Handle non-standard error responses
        const data = error.response.data;
        if (typeof data === 'string') {
          message = parseFetchError({ message: data });
        } else if (data.message) {
          message = data.message;
        }
      } else {
        // Network or unknown errors
        message = parseFetchError(error);
      }

      dispatch(
        addToast({
          type,
          title: 'Error',
          message,
        })
      );

      return message;
    },
    [dispatch]
  );

  const handleNotifiableError = useCallback(
    (error: any): boolean => {
      if (isApiError(error)) {
        if (NOTIFIABLE_ERROR_CODES.includes(error.error.code)) {
          handleApiError(error);
          return true;
        }
      }
      return false;
    },
    [handleApiError]
  );

  return {
    handleApiError,
    handleNotifiableError,
    parseFetchError,
    isApiError,
  };
}

/**
 * Global error event handler for uncaught errors
 */
export function setupGlobalErrorHandlers() {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled Promise Rejection:', event.reason);

    // Don't show toast for network errors (they're usually handled elsewhere)
    if (event.reason?.code === 'ECONNREFUSED') {
      return;
    }

    // Show generic toast for other unhandled errors
    const errorMessage = event.reason?.message || 'An unexpected error occurred';

    // Dispatch toast through a custom event (components can listen)
    window.dispatchEvent(
      new CustomEvent('global-error', {
        detail: {
          message: errorMessage,
          type: 'error',
        },
      })
    );
  });

  // Handle uncaught errors
  window.addEventListener('error', (event) => {
    // Don't handle resource loading errors (images, scripts, etc.)
    if (event.target !== window) {
      return;
    }

    console.error('Uncaught Error:', event.error);
  });
}

/**
 * Hook for listening to global errors
 */
export function useGlobalErrorListener(
  callback: (detail: { message: string; type: string }) => void
) {
  useEffect(() => {
    const handler = (event: CustomEvent) => {
      callback(event.detail);
    };

    window.addEventListener('global-error', handler as EventListener);

    return () => {
      window.removeEventListener('global-error', handler as EventListener);
    };
  }, [callback]);
}
