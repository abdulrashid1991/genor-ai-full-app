import { useEffect, useState } from 'react';

export const useBackButton = (func?: () => void) => {
  const [isBack, setIsBack] = useState(false);
  const handleEvent = () => {
    setIsBack(true);
    func && func();
  };

  useEffect(() => {
    window.addEventListener('popstate', handleEvent);
    return () => window.removeEventListener('popstate', handleEvent);
  });

  return isBack;
};
