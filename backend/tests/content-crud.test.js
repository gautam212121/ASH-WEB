import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  ALLOWED_CONTENT_KEYS,
  normalizeSectionValue,
  mergeSiteContentRows,
  upsertSectionItem,
  deleteSectionItem
} = require('../src/lib/contentHelpers.js');

test('ALLOWED_CONTENT_KEYS supports hero, portfolio, and header contact config', () => {
  assert.ok(ALLOWED_CONTENT_KEYS.includes('hero'));
  assert.ok(ALLOWED_CONTENT_KEYS.includes('portfolio'));
  assert.ok(ALLOWED_CONTENT_KEYS.includes('header'));
});

test('normalizeSectionValue sanitizes header phone, whatsapp digits, email, and toggle', () => {
  const normalized = normalizeSectionValue('header', {
    phone: ' +91 99887 76655 ',
    whatsapp: '+91 99887-76655',
    email: ' hello@example.com ',
    showPhoneInHeader: true
  });
  assert.equal(normalized.phone, '+91 99887 76655');
  assert.equal(normalized.whatsapp, '919988776655');
  assert.equal(normalized.email, 'hello@example.com');
  assert.equal(normalized.showPhoneInHeader, true);
});

test('normalizeSectionValue sanitizes dynamic header brand, navLinks, and socialLinks', () => {
  const normalized = normalizeSectionValue('header', {
    brandName: '  ASHTech IT  ',
    brandShort: 'AT',
    navLinks: [
      { to: 'services', labelEn: 'Services', labelHi: 'सेवाएं', enabled: true },
      { to: '/bad', labelEn: '', enabled: true }
    ],
    socialLinks: {
      instagram: 'instagram.com/ashtech',
      linkedin: 'https://linkedin.com/company/ashtech',
      github: 'javascript:alert(1)',
      twitter: 'https://x.com/ashtech'
    }
  });
  assert.equal(normalized.brandName, 'ASHTech IT');
  assert.equal(normalized.brandShort, 'AT');
  assert.equal(normalized.navLinks.length, 1);
  assert.equal(normalized.navLinks[0].to, '/services');
  assert.equal(normalized.socialLinks.instagram, 'https://instagram.com/ashtech');
  assert.equal(normalized.socialLinks.linkedin, 'https://linkedin.com/company/ashtech');
  assert.equal(normalized.socialLinks.github, '');
  assert.equal(normalized.socialLinks.twitter, 'https://x.com/ashtech');
});

test('Hero slide CRUD supports adding multiple slides, updating, and deleting', () => {
  let hero = normalizeSectionValue('hero', { tag: 'Custom Tag', slides: [] });

  const add1 = upsertSectionItem('hero', hero, {
    mediaId: 'media-1',
    title: 'College ERP Demo',
    description: 'Student portal demo'
  });
  hero = add1.nextSectionValue;
  assert.equal(hero.slides.length, 1);
  assert.equal(hero.slides[0].imageUrl, '/api/public/media/media-1');

  const add2 = upsertSectionItem('hero', hero, {
    mediaId: 'media-2',
    title: 'E-Commerce Demo'
  });
  hero = add2.nextSectionValue;
  assert.equal(hero.slides.length, 2);

  const edit1 = upsertSectionItem(
    'hero',
    hero,
    { title: 'College ERP v2', description: 'Updated demo copy' },
    add1.savedItem.id
  );
  hero = edit1.nextSectionValue;
  assert.equal(hero.slides[0].title, 'College ERP v2');
  assert.equal(hero.slides.length, 2);

  const del1 = deleteSectionItem('hero', hero, add1.savedItem.id);
  assert.equal(del1.found, true);
  assert.equal(del1.nextSectionValue.slides.length, 1);
  assert.equal(del1.nextSectionValue.slides[0].id, add2.savedItem.id);
});

test('Portfolio item CRUD supports creating, updating, and deleting cards with media', () => {
  const initial = mergeSiteContentRows([]);
  let portfolio = initial.portfolio;
  assert.deepEqual(portfolio.items, []);

  const created = upsertSectionItem('portfolio', portfolio, {
    client: 'Campus ERP',
    title: 'University Management Suite',
    mediaId: 'img-99',
    tags: ['ERP', 'Auth']
  });
  portfolio = created.nextSectionValue;
  assert.equal(portfolio.items.length, 1);
  assert.equal(portfolio.items[0].imageUrl, '/api/public/media/img-99');

  const updated = upsertSectionItem(
    'portfolio',
    portfolio,
    { title: 'University ERP Pro' },
    created.savedItem.id
  );
  assert.equal(updated.nextSectionValue.items[0].title, 'University ERP Pro');

  const deleted = deleteSectionItem('portfolio', updated.nextSectionValue, created.savedItem.id);
  assert.equal(deleted.found, true);
  assert.equal(deleted.nextSectionValue.items.length, 0);
});

test('Services, Packages, Process, FAQ, and Testimonials support item CRUD', () => {
  for (const section of ['services', 'packages', 'process', 'faq', 'testimonials']) {
    const added = upsertSectionItem(section, {}, { title: `${section} item 1`, isActive: true });
    assert.equal(added.nextSectionValue.items.length, 1);
    const updated = upsertSectionItem(
      section,
      added.nextSectionValue,
      { title: `${section} item updated` },
      added.savedItem.id
    );
    assert.equal(updated.nextSectionValue.items[0].title, `${section} item updated`);
    const removed = deleteSectionItem(section, updated.nextSectionValue, added.savedItem.id);
    assert.equal(removed.found, true);
    assert.equal(removed.nextSectionValue.items.length, 0);
  }
});
