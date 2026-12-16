'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { API_BASE } from '../lib/api';
import { CONTACT } from '../lib/data';

const SiteContentContext = createContext({ _loaded: false });

const DEFAULT_HEADER_NAV = [
  { to: '/services', labelEn: 'IT Services', labelHi: 'IT सर्विसेज', enabled: true },
  { to: '/portfolio', labelEn: 'IT Solutions', labelHi: 'IT सॉल्यूशंस', enabled: true },
  { to: '/packages', labelEn: 'Engagement', labelHi: 'एंगेजमेंट', enabled: true },
  { to: '/reviews', labelEn: 'Standards', labelHi: 'मानक', enabled: true },
  { to: '/process', labelEn: 'How It Works', labelHi: 'प्रोसेस', enabled: true },
  { to: '/faq', labelEn: 'FAQ', labelHi: 'सवाल-जवाब', enabled: true }
];

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState({ _loaded: false });

  useEffect(() => {
    let active = true;

    async function loadContent() {
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        try {
          const response = await fetch(`${API_BASE}/api/public/content`, {
            credentials: 'include',
            cache: 'no-store'
          });
          if (!response.ok) {
            throw new Error(`Content request failed (${response.status})`);
          }
          const result = await response.json();
          if (active) {
            setContent({ ...(result.data || {}), _loaded: true });
          }
          return;
        } catch (error) {
          if (attempt < 2) {
            await new Promise(resolve => setTimeout(resolve, 1500));
            continue;
          }
          console.error('Failed to load website content:', error);
          if (active) {
            setContent(prev => ({ ...prev, _loaded: true }));
          }
        }
      }
    }

    loadContent();
    return () => { active = false; };
  }, []);

  return <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>;
}

export const useSiteContent = () => useContext(SiteContentContext);

export function useSiteHeaderConfig() {
  const content = useSiteContent();
  const h = content?.header || {};
  return {
    brandName: h.brandName || 'ASHWeb',
    brandShort: h.brandShort || 'A',
    phone: h.phone || CONTACT.phone,
    whatsapp: h.whatsapp || CONTACT.whatsapp,
    email: h.email || CONTACT.email,
    location: h.location || 'Remote & Multi-Region IT Services',
    workingHours: h.workingHours || 'Mon–Sat, 9:00 AM – 8:00 PM IST',
    showPhoneInHeader: h.showPhoneInHeader !== false,
    ctaLabel: h.ctaLabel || '',
    whatsappLabel: h.whatsappLabel || '',
    navLinks: Array.isArray(h.navLinks) && h.navLinks.length > 0 ? h.navLinks : DEFAULT_HEADER_NAV,
    socialLinks: {
      instagram: h.socialLinks?.instagram ?? CONTACT.instagram,
      linkedin: h.socialLinks?.linkedin ?? CONTACT.linkedin,
      github: h.socialLinks?.github || '',
      twitter: h.socialLinks?.twitter || '',
      youtube: h.socialLinks?.youtube || '',
      facebook: h.socialLinks?.facebook || ''
    }
  };
}
