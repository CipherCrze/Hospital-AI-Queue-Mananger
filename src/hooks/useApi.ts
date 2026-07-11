import { useState, useCallback } from 'react';

/**
 * Custom hook for making API calls with loading/error state management.
 *
 * @param {Function} apiFunction - The API function to call (from utils/api.js)
 * @returns {{ data: any, loading: boolean, error: string|null, execute: Function }}
 *
 * Usage:
 *   const { data, loading, error, execute } = useApi(getQueue);
 *   // execute() calls getQueue() and manages state
 *   // execute(payload) calls getQueue(payload)
 */
export default function useApi(apiFunction) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiFunction(...args);
        setData(response.data);
        return response.data;
      } catch (err) {
        const message =
          err.response?.data?.detail || err.message || 'Something went wrong';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiFunction]
  );

  return { data, loading, error, execute };
}
