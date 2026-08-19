import { useState, useEffect, Dispatch, SetStateAction, useRef } from 'react';

/**
 * Loads data from localStorage with error handling and fallback.
 */
export function loadStoredData<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = window.localStorage.getItem(key);
    if (item === null) return fallback;
    return JSON.parse(item) as T;
  } catch (error) {
    console.warn(`[Storage] Failed to parse key "${key}" from localStorage, falling back to initial data.`, error);
    return fallback;
  }
}

/**
 * Saves data to localStorage with error handling.
 */
export function saveStoredData<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[Storage] Failed to save key "${key}" to localStorage.`, error);
  }
}

/**
 * Custom hook to manage state synchronized with backend API and localStorage as fallback.
 */
export function usePersistentState<T>(
  key: string,
  initialValue: T | (() => T)
): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    const fallback = typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue;
    const stored = loadStoredData<T>(key, fallback);
    
    // Intelligently bypass empty cache to force loading newly seeded test data
    if (Array.isArray(stored) && stored.length === 0 && Array.isArray(fallback) && fallback.length > 0) {
      saveStoredData(key, fallback);
      return fallback;
    }
    
    return stored;
  });

  const isFirstMount = useRef(true);
  const skipNextSave = useRef(false);

  // Initial fetch from server
  useEffect(() => {
    fetch(`/api/data/${key}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.value) {
          skipNextSave.current = true; // Don't trigger a POST save when we just loaded it
          setState(data.value);
          saveStoredData(key, data.value);
        }
      })
      .catch(err => {
        console.warn(`[Storage] Failed to fetch key "${key}" from server, relying on local state.`, err);
      });
  }, [key]);

  // Polling to keep in sync across portals
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetch(`/api/data/${key}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.value) {
            // We use functional state update to compare with current state to avoid unnecessary re-renders
            setState(prev => {
              const strPrev = JSON.stringify(prev);
              const strNew = JSON.stringify(data.value);
              if (strPrev !== strNew) {
                skipNextSave.current = true;
                saveStoredData(key, data.value);
                return data.value;
              }
              return prev;
            });
          }
        })
        .catch(() => {});
    }, 5000); // poll every 5 seconds

    return () => clearInterval(intervalId);
  }, [key]);

  // Custom setter that saves to localStorage and server
  const setPersistentState = (action: SetStateAction<T>) => {
    setState(prev => {
      const newValue = typeof action === 'function' ? (action as (prevState: T) => T)(prev) : action;
      
      saveStoredData(key, newValue);
      
      fetch(`/api/data/${key}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ value: newValue })
      }).catch(err => {
        console.warn(`[Storage] Failed to save key "${key}" to server.`, err);
      });
      
      return newValue;
    });
  };

  // Sync across tabs in the same browser instantly
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        skipNextSave.current = true;
        setState(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  return [state, setPersistentState];
}
