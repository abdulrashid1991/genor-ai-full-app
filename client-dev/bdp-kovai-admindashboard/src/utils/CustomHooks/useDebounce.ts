import { useCallback, useRef } from "react";

export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number,
  options: { leading?: boolean } = {}
) {
  const timeoutRef = useRef<number | null>(null);
  const isLeadingInvoked = useRef(false);

  const debouncedCallback = useCallback(
    (...args: Parameters<T>) => {
      if (options.leading && !isLeadingInvoked.current) {
        callback(...args);
        isLeadingInvoked.current = true;
      }

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = window.setTimeout(() => {
        if (!options.leading) {
          callback(...args);
        }
        isLeadingInvoked.current = false;
      }, delay);
    },
    [callback, delay, options.leading]
  );
  return debouncedCallback;
  //   return debouncedCallback as MouseEventHandler<any>;
}
