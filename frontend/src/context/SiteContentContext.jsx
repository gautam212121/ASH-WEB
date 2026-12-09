'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { API_BASE } from '../lib/api';

const SiteContentContext = createContext({});

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState({});

  useEffect(() => {
    fetch(`${API_BASE}/api/public/content`, { credentials: 'include' })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('Content request failed')))
      .then(result => setContent(result.data || {}))
      .catch(error => console.error('Failed to load website content:', error));
  }, []);

  return <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>;
}

export const useSiteContent = () => useContext(SiteContentContext);
