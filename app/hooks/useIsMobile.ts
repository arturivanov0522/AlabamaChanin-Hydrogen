import {useEffect, useState} from 'react';

export function useIsMobile(breakpoint = '(max-width: 768px)') {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(breakpoint);
    const updateMatch = () => setIsMobile(mediaQuery.matches);
    updateMatch();

    mediaQuery.addEventListener('change', updateMatch);
    return () => mediaQuery.removeEventListener('change', updateMatch);
  }, [breakpoint]);

  return isMobile;
}