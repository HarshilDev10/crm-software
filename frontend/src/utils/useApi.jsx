import React, { useState, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';

/**
 * Custom hook for API calls with loading, error handling, and retry logic
 */
export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (
    apiCall,
    {
      onSuccess,
      onError,
      successMessage,
      errorMessage,
      showErrorToast = true,
      retryCount = 0,
      retryDelay = 1000
    } = {}
  ) => {
    setLoading(true);
    setError(null);

    let attempts = 0;
    const maxAttempts = retryCount + 1;

    while (attempts < maxAttempts) {
      try {
        const response = await apiCall();
        
        if (successMessage) {
          toast.success(successMessage);
        }
        
        if (onSuccess) {
          onSuccess(response);
        }

        setLoading(false);
        return { data: response, error: null };
      } catch (err) {
        attempts++;
        
        // Don't retry on 4xx errors (client errors)
        const isClientError = err.response?.status >= 400 && err.response?.status < 500;
        
        if (attempts >= maxAttempts || isClientError) {
          const errorMsg = err.response?.data?.message || errorMessage || 'An error occurred';
          
          setError(errorMsg);
          
          if (showErrorToast) {
            toast.error(errorMsg);
          }
          
          if (onError) {
            onError(err);
          }
          
          setLoading(false);
          return { data: null, error: err };
        }

        // Wait before retrying
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, retryDelay * attempts));
        }
      }
    }

    setLoading(false);
    return { data: null, error };
  }, []);

  return { execute, loading, error };
};

/**
 * Hook for handling network status
 */
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Connection restored');
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.error('No internet connection');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
};

// Debounce utility
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};