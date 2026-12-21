import { useEffect, useRef } from 'react';

export function usePrevious(value: any, defaultValue = {}) {
  const ref = useRef(defaultValue);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}
