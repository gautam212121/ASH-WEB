const crypto = require('crypto');

const ALLOWED_CONTENT_KEYS = ['hero', 'portfolio', 'header', 'services', 'testimonials', 'packages'];

const DEFAULT_CONTENT = {
  hero: {
    imageUrl: '/hero-devices.png',
    slides: []
  },
  portfolio: {
    items: []
  },
  header: {
    phone: '+91 98765 43210',
    whatsapp: '919876543210',
    email: 'contact@ashwebsite.com',
    showPhoneInHeader: true
  }
};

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

  if (key === 'portfolio') {
    const rawItems = Array.isArray(merged.items) ? merged.items : [];
    merged.items = rawItems.map(normalizeCollectionEntry).filter(Boolean);
  }

  if (key === 'header') {
    merged.phone = String(merged.phone ?? DEFAULT_CONTENT.header.phone).trim();
    merged.whatsapp = String(merged.whatsapp ?? DEFAULT_CONTENT.header.whatsapp).replace(/[^\d]/g, '') || DEFAULT_CONTENT.header.whatsapp;
    merged.email = String(merged.email ?? DEFAULT_CONTENT.header.email).trim();
    merged.showPhoneInHeader = merged.showPhoneInHeader !== false;
  }

  return merged;
}

function mergeSiteContentRows(rows = []) {
  const result = {
    hero: normalizeSectionValue('hero', DEFAULT_CONTENT.hero),
    portfolio: normalizeSectionValue('portfolio', DEFAULT_CONTENT.portfolio),
    header: normalizeSectionValue('header', DEFAULT_CONTENT.header)
  };
  for (const row of rows) {
    if (row?.contentKey) {
      result[row.contentKey] = normalizeSectionValue(row.contentKey, row.value);
    }
  }
  return result;
}

function getCollectionFieldForSection(section) {
  if (section === 'hero') return 'slides';
  if (section === 'portfolio') return 'items';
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
  DEFAULT_CONTENT,
  publicMediaUrl,
  normalizeSectionValue,
  mergeSiteContentRows,
  getCollectionFieldForSection,
  upsertSectionItem,
  deleteSectionItem
};
