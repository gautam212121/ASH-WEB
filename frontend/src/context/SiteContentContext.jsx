'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { API_BASE } from '../lib/api';

const SiteContentContext = createContext({ isContentLoaded: false });

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState({});
  const [isContentLoaded, setIsContentLoaded] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/public/content`, { credentials: 'include', cache: 'no-store' })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('Content request failed')))
      .then(result => setContent(result.data || {}))
      .catch(error => console.error('Failed to load website content:', error))
      .finally(() => setIsContentLoaded(true));
  }, []);

  return (
    <SiteContentContext.Provider value={{ ...content, isContentLoaded }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export const useSiteContent = () => useContext(SiteContentContext);
