const crypto = require('crypto');

const ALLOWED_CONTENT_KEYS = [
  'hero',
  'portfolio',
  'header',
  'services',
  'testimonials',
  'packages',
  'process',
  'faq',
  'trust',
  'cta'
];

const ITEM_COLLECTION_SECTIONS = [
  'portfolio',
  'services',
  'testimonials',
  'packages',
  'process',
  'faq',
  'trust'
];

const DEFAULT_NAV_LINKS = [
  { to: '/services', labelEn: 'IT Services', labelHi: 'IT सर्विसेज', enabled: true },
  { to: '/portfolio', labelEn: 'IT Solutions', labelHi: 'IT सॉल्यूशंस', enabled: true },
  { to: '/packages', labelEn: 'Engagement', labelHi: 'एंगेजमेंट', enabled: true },
  { to: '/reviews', labelEn: 'Standards', labelHi: 'मानक', enabled: true },
  { to: '/process', labelEn: 'How It Works', labelHi: 'प्रोसेस', enabled: true },
  { to: '/faq', labelEn: 'FAQ', labelHi: 'सवाल-जवाब', enabled: true }
];

const DEFAULT_SOCIAL_LINKS = {
  instagram: 'https://instagram.com',
  linkedin: 'https://linkedin.com',
  github: '',
  twitter: '',
  youtube: '',
  facebook: ''
};

const DEFAULT_CONTENT = {
  hero: {
    imageUrl: '/hero-devices.png',
    slides: []
  },
  portfolio: {
    tag: '',
    title: '',
    titleHighlight: '',
    subtitle: '',
    items: []
  },
  header: {
    brandName: 'ASHWeb',
    brandShort: 'A',
    phone: '+91 98765 43210',
    whatsapp: '919876543210',
    email: 'contact@ashwebsite.com',
    location: 'Remote & Multi-Region IT Services',
    workingHours: 'Mon–Sat, 9:00 AM – 8:00 PM IST',
    showPhoneInHeader: true,
    ctaLabel: '',
    whatsappLabel: '',
    navLinks: DEFAULT_NAV_LINKS,
    socialLinks: DEFAULT_SOCIAL_LINKS
  },
  services: {
    tag: '',
    title: '',
    titleHighlight: '',
    subtitle: '',
    items: []
  },
  packages: {
    tag: '',
    title: '',
    titleHighlight: '',
    subtitle: '',
    disclaimer: '',
    items: []
  },
  testimonials: {
    tag: '',
    title: '',
    titleHighlight: '',
    subtitle: '',
    ratingText: '',
    items: []
  },
  process: {
    tag: '',
    title: '',
    titleHighlight: '',
    subtitle: '',
    items: []
  },
  faq: {
    tag: '',
    title: '',
    titleHighlight: '',
    subtitle: '',
    items: []
  },
  trust: {
    notice: '',
    logosTitle: '',
    pillars: [],
    items: []
  },
  cta: {
    title: '',
    titleHighlight: '',
    subtitle: '',
    primary: '',
    secondary: ''
  }
};

function sanitizeExternalUrl(rawUrl, fallback = '') {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return fallback;
}

function normalizeNavLinks(rawLinks) {
  if (!Array.isArray(rawLinks) || rawLinks.length === 0) {
    return DEFAULT_NAV_LINKS.map(item => ({ ...item }));
  }
  const cleaned = rawLinks
    .filter(item => item && typeof item === 'object')
    .map(item => {
      const to = String(item.to ?? '').trim();
      const labelEn = String(item.labelEn ?? item.label ?? '').trim();
      const labelHi = String(item.labelHi ?? labelEn).trim();
      if (!to || !labelEn) return null;
      return {
        to: to.startsWith('/') || /^https?:\/\//i.test(to) ? to : `/${to}`,
        labelEn,
        labelHi: labelHi || labelEn,
        enabled: item.enabled !== false
      };
    })
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : DEFAULT_NAV_LINKS.map(item => ({ ...item }));
}

function normalizeSocialLinks(rawSocial) {
  const source = rawSocial && typeof rawSocial === 'object' ? rawSocial : {};
  return {
    instagram: source.instagram !== undefined ? sanitizeExternalUrl(source.instagram) : DEFAULT_SOCIAL_LINKS.instagram,
    linkedin: source.linkedin !== undefined ? sanitizeExternalUrl(source.linkedin) : DEFAULT_SOCIAL_LINKS.linkedin,
    github: sanitizeExternalUrl(source.github ?? ''),
    twitter: sanitizeExternalUrl(source.twitter ?? ''),
    youtube: sanitizeExternalUrl(source.youtube ?? ''),
    facebook: sanitizeExternalUrl(source.facebook ?? '')
  };
}

function publicMediaUrl(id) {
  return `/api/public/media/${id}`;
}

function normalizeCollectionEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const normalized = { ...entry };
  if (!normalized.id) {
    normalized.id = crypto.randomUUID();
  }
  if (normalized.mediaId) {
    normalized.imageUrl = publicMediaUrl(normalized.mediaId);
  }
  return normalized;
}

function normalizeSectionValue(key, rawValue) {
  const base = DEFAULT_CONTENT[key] && typeof DEFAULT_CONTENT[key] === 'object'
    ? { ...DEFAULT_CONTENT[key] }
    : {};
  if (!rawValue || typeof rawValue !== 'object') {
    return base;
  }

  const merged = { ...base, ...rawValue };

  if (key === 'hero') {
    if (merged.mediaId) {
      merged.imageUrl = publicMediaUrl(merged.mediaId);
    }
    const rawSlides = Array.isArray(merged.slides) ? merged.slides : [];
    merged.slides = rawSlides.map(normalizeCollectionEntry).filter(Boolean);
    if (!merged.imageUrl && merged.slides[0]?.imageUrl) {
      merged.imageUrl = merged.slides[0].imageUrl;
    }
  }

  if (ITEM_COLLECTION_SECTIONS.includes(key)) {
    const rawItems = Array.isArray(merged.items) ? merged.items : [];
    merged.items = rawItems.map(normalizeCollectionEntry).filter(Boolean);
  }

  if (key === 'trust') {
    merged.pillars = Array.isArray(merged.pillars) ? merged.pillars.filter(Boolean) : [];
  }

  if (key === 'header') {
    merged.brandName = String(merged.brandName ?? DEFAULT_CONTENT.header.brandName).trim() || DEFAULT_CONTENT.header.brandName;
    merged.brandShort = String(merged.brandShort ?? DEFAULT_CONTENT.header.brandShort).trim().slice(0, 3) || DEFAULT_CONTENT.header.brandShort;
    merged.phone = String(merged.phone ?? DEFAULT_CONTENT.header.phone).trim();
    merged.whatsapp = String(merged.whatsapp ?? DEFAULT_CONTENT.header.whatsapp).replace(/[^\d]/g, '') || DEFAULT_CONTENT.header.whatsapp;
    merged.email = String(merged.email ?? DEFAULT_CONTENT.header.email).trim();
    merged.location = String(merged.location ?? DEFAULT_CONTENT.header.location).trim() || DEFAULT_CONTENT.header.location;
    merged.workingHours = String(merged.workingHours ?? DEFAULT_CONTENT.header.workingHours).trim() || DEFAULT_CONTENT.header.workingHours;
    merged.showPhoneInHeader = merged.showPhoneInHeader !== false;
    merged.ctaLabel = String(merged.ctaLabel ?? '').trim();
    merged.whatsappLabel = String(merged.whatsappLabel ?? '').trim();
    merged.navLinks = normalizeNavLinks(merged.navLinks);
    merged.socialLinks = normalizeSocialLinks(merged.socialLinks);
  }

  return merged;
}

function mergeSiteContentRows(rows = []) {
  const result = {};
  for (const key of ALLOWED_CONTENT_KEYS) {
    result[key] = normalizeSectionValue(key, DEFAULT_CONTENT[key] || {});
  }
  for (const row of rows) {
    if (row?.contentKey) {
      result[row.contentKey] = normalizeSectionValue(row.contentKey, row.value);
    }
  }
  return result;
}

function getCollectionFieldForSection(section) {
  if (section === 'hero') return 'slides';
  if (ITEM_COLLECTION_SECTIONS.includes(section)) return 'items';
  return null;
}

function upsertSectionItem(section, existingValue, itemInput, itemId = null) {
  const field = getCollectionFieldForSection(section);
  if (!field) throw new Error(`Unsupported item collection section: ${section}`);

  const current = normalizeSectionValue(section, existingValue);
  const list = Array.isArray(current[field]) ? [...current[field]] : [];
  const nextEntry = normalizeCollectionEntry({
    ...itemInput,
    ...(itemId ? { id: itemId } : {})
  });
  if (!nextEntry) throw new Error('Invalid item payload');

  const existingIndex = list.findIndex(item => item.id === nextEntry.id);
  if (existingIndex >= 0) {
    list[existingIndex] = { ...list[existingIndex], ...nextEntry };
  } else {
    list.push(nextEntry);
  }

  return {
    nextSectionValue: normalizeSectionValue(section, { ...current, [field]: list }),
    savedItem: list[existingIndex >= 0 ? existingIndex : list.length - 1]
  };
}

function deleteSectionItem(section, existingValue, itemId) {
  const field = getCollectionFieldForSection(section);
  if (!field) throw new Error(`Unsupported item collection section: ${section}`);

  const current = normalizeSectionValue(section, existingValue);
  const list = Array.isArray(current[field]) ? current[field] : [];
  const filtered = list.filter(item => item.id !== itemId);
  if (filtered.length === list.length) {
    return { found: false, nextSectionValue: current };
  }
  return {
    found: true,
    nextSectionValue: normalizeSectionValue(section, { ...current, [field]: filtered })
  };
}

module.exports = {
  ALLOWED_CONTENT_KEYS,
  ITEM_COLLECTION_SECTIONS,
  DEFAULT_CONTENT,
  DEFAULT_NAV_LINKS,
  DEFAULT_SOCIAL_LINKS,
  publicMediaUrl,
  normalizeSectionValue,
  mergeSiteContentRows,
  getCollectionFieldForSection,
  upsertSectionItem,
  deleteSectionItem
};
