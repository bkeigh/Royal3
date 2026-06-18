import { Dispatch, SetStateAction, useEffect, useState } from 'react';

export function usePersistentState<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? ({ ...initialValue, ...JSON.parse(stored) } as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    // Future backend sync can mirror this payload without changing game components.
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
