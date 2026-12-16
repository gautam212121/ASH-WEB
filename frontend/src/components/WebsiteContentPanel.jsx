'use client';

import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Edit3,
  Eye,
  Image as ImageIcon,
  Layers,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { authFetch, resolveMediaUrl } from '../lib/api';
import { CONTACT, translations } from '../lib/data';

const api = (path, options = {}) => authFetch(path, options);

const GRADIENT_PRESETS = [
  { label: 'Blue -> Cyan', value: 'from-blue-600 via-indigo-600 to-cyan-500' },
  { label: 'Orange -> Amber', value: 'from-orange-500 via-amber-500 to-red-500' },
  { label: 'Emerald -> Teal', value: 'from-emerald-500 via-teal-600 to-cyan-600' },
  { label: 'Purple -> Pink', value: 'from-purple-600 via-indigo-600 to-pink-600' },
  { label: 'Rose -> Orange', value: 'from-rose-500 via-pink-600 to-orange-500' },
  { label: 'Slate -> Blue', value: 'from-slate-800 via-blue-900 to-indigo-900' }
];

const EMPTY_HERO_SLIDE = {
  id: '',
  mediaId: '',
  imageUrl: '',
  title: '',
  badge: 'Live Demo',
  projectType: '',
  description: '',
  techTagsText: 'Next.js, React, Node.js, SQL',
  ctaLabel: 'Open Demo & Contact Form',
  demoUrl: '',
  isActive: true
};

const EMPTY_PORTFOLIO_ITEM = {
  id: '',
  mediaId: '',
  imageUrl: '',
  category: '',
  city: '',
  client: '',
  title: '',
  result: '',
  metric: '',
  tagsText: '',
  gradient: GRADIENT_PRESETS[0].value,
  emoji: '💻',
  isActive: true
};

const EMPTY_SERVICE_ITEM = {
  id: '',
  title: '',
  badge: '',
  desc: '',
  deliverablesText: '',
  isActive: true
};

const DEFAULT_NAV_LINKS = [
  { to: '/services', labelEn: 'IT Services', labelHi: 'IT सर्विसेज', enabled: true },
  { to: '/portfolio', labelEn: 'IT Solutions', labelHi: 'IT सॉल्यूशंस', enabled: true },
  { to: '/packages', labelEn: 'Engagement', labelHi: 'एंगेजमेंट', enabled: true },
  { to: '/reviews', labelEn: 'Standards', labelHi: 'मानक', enabled: true },
  { to: '/process', labelEn: 'How It Works', labelHi: 'प्रोसेस', enabled: true },
  { to: '/faq', labelEn: 'FAQ', labelHi: 'सवाल-जवाब', enabled: true }
];

const DEFAULT_SOCIAL_LINKS = {
  instagram: CONTACT.instagram,
  linkedin: CONTACT.linkedin,
  github: '',
  twitter: '',
  youtube: '',
  facebook: ''
};

export default function WebsiteContentPanel() {
  const [activeTab, setActiveTab] = useState('hero');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [media, setMedia] = useState([]);
  const [headerForm, setHeaderForm] = useState({
    brandName: 'ASHWeb',
    brandShort: 'A',
    phone: CONTACT.phone,
    whatsapp: CONTACT.whatsapp,
    email: CONTACT.email,
    location: 'Remote & Multi-Region IT Services',
    workingHours: 'Mon–Sat, 9:00 AM – 8:00 PM IST',
    showPhoneInHeader: true,
    ctaLabel: '',
    whatsappLabel: '',
    navLinks: DEFAULT_NAV_LINKS,
    socialLinks: DEFAULT_SOCIAL_LINKS
  });
  const [heroCopy, setHeroCopy] = useState({
    tag: '',
    titleLine1: '',
    titleHighlight: '',
    titleLine2: '',
    valuePill: '',
    subtitle: '',
    primaryCta: '',
    secondaryCta: '',
    whatsappCta: ''
  });
  const [heroSlides, setHeroSlides] = useState([]);
  const [portfolioItems, setPortfolioItems] = useState([]);
  const [servicesCopy, setServicesCopy] = useState({
    tag: '',
    title: '',
    titleHighlight: '',
    subtitle: ''
  });
  const [serviceItems, setServiceItems] = useState([]);

  // Slide / Card editor state
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [slideDraft, setSlideDraft] = useState(EMPTY_HERO_SLIDE);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [portfolioDraft, setPortfolioDraft] = useState(EMPTY_PORTFOLIO_ITEM);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [serviceDraft, setServiceDraft] = useState(EMPTY_SERVICE_ITEM);
  const [previewSlideIndex, setPreviewSlideIndex] = useState(0);
  const [copiedId, setCopiedId] = useState('');

  function notify(type, text) {
    setMessage({ type, text });
  }

  function applyLoadedState(contentData, mediaList) {
    const hero = contentData?.hero || {};
    const header = contentData?.header || {};
    const portfolio = contentData?.portfolio || {};

    setHeaderForm({
      brandName: header.brandName ?? 'ASHWeb',
      brandShort: header.brandShort ?? 'A',
      phone: header.phone ?? CONTACT.phone,
      whatsapp: header.whatsapp ?? CONTACT.whatsapp,
      email: header.email ?? CONTACT.email,
      location: header.location ?? 'Remote & Multi-Region IT Services',
      workingHours: header.workingHours ?? 'Mon–Sat, 9:00 AM – 8:00 PM IST',
      showPhoneInHeader: header.showPhoneInHeader !== false,
      ctaLabel: header.ctaLabel ?? '',
      whatsappLabel: header.whatsappLabel ?? '',
      navLinks: Array.isArray(header.navLinks) && header.navLinks.length > 0 ? header.navLinks : DEFAULT_NAV_LINKS,
      socialLinks: {
        ...DEFAULT_SOCIAL_LINKS,
        ...(header.socialLinks || {})
      }
    });
    setHeroCopy({
      tag: hero.tag || '',
      titleLine1: hero.titleLine1 || '',
      titleHighlight: hero.titleHighlight || '',
      titleLine2: hero.titleLine2 || '',
      valuePill: hero.valuePill || '',
      subtitle: hero.subtitle || '',
      primaryCta: hero.primaryCta || '',
      secondaryCta: hero.secondaryCta || '',
      whatsappCta: hero.whatsappCta || ''
    });
    setHeroSlides(Array.isArray(hero.slides) ? hero.slides : []);
    setPortfolioItems(Array.isArray(portfolio.items) ? portfolio.items : []);
    const services = contentData?.services || {};
    setServicesCopy({
      tag: services.tag || '',
      title: services.title || '',
      titleHighlight: services.titleHighlight || '',
      subtitle: services.subtitle || ''
    });
    setServiceItems(Array.isArray(services.items) ? services.items : []);
    setMedia(Array.isArray(mediaList) ? mediaList : []);
  }

  async function loadAll() {
    setLoading(true);
    try {
      const [contentRes, mediaRes] = await Promise.all([api('/api/admin/content'), api('/api/admin/media')]);
      const contentJson = await contentRes.json();
      const mediaJson = await mediaRes.json();
      if (!contentRes.ok) throw new Error(contentJson.error || 'Failed to load website content');
      if (!mediaRes.ok) throw new Error(mediaJson.error || 'Failed to load media library');
      applyLoadedState(contentJson.data || {}, mediaJson.data || []);
    } catch (error) {
      notify('error', error.message || 'Unable to load website CMS data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([api('/api/admin/content'), api('/api/admin/media')])
      .then(async ([contentRes, mediaRes]) => {
        const contentJson = await contentRes.json();
        const mediaJson = await mediaRes.json();
        if (!active) return;
        if (!contentRes.ok) throw new Error(contentJson.error || 'Failed to load website content');
        if (!mediaRes.ok) throw new Error(mediaJson.error || 'Failed to load media library');
        applyLoadedState(contentJson.data || {}, mediaJson.data || []);
      })
      .catch(error => {
        if (active) notify('error', error.message || 'Unable to load website CMS data');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function uploadSingleFile(file, altText = '') {
    const formData = new FormData();
    formData.append('file', file);
    if (altText) formData.append('alt', altText);
    const res = await api('/api/admin/media', { method: 'POST', body: formData });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || `Upload failed for ${file.name}`);
    return json.data;
  }

  async function handleMultiImageUpload(event, target = 'library') {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const item = await uploadSingleFile(file, file.name.replace(/\.[^.]+$/, ''));
        uploaded.push(item);
      }

      if (target === 'hero_slides') {
        let updatedSlides = [...heroSlides];
        for (const img of uploaded) {
          const res = await api('/api/admin/content/hero/items', {
            method: 'POST',
            body: JSON.stringify({
              mediaId: img.id,
              imageUrl: img.url,
              title: img.alt || img.filename.replace(/\.[^.]+$/, ''),
              badge: 'Live Demo',
              description: heroCopy.subtitle || translations.en.hero.subtitle,
              techTags: ['Next.js', 'React', 'Node.js', 'SQL'],
              ctaLabel: 'Open Demo & Contact Form',
              isActive: true
            })
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error || 'Failed to add hero slide');
          updatedSlides = json.section?.slides || updatedSlides;
        }
        setHeroSlides(updatedSlides);
        notify('success', `${uploaded.length} hero image(s) uploaded and added to Hero Demo Showcase.`);
      } else if (target === 'slide_draft') {
        const first = uploaded[0];
        setSlideDraft(prev => ({ ...prev, mediaId: first.id, imageUrl: first.url }));
        notify('success', 'Hero slide image uploaded.');
      } else if (target === 'portfolio_draft') {
        const first = uploaded[0];
        setPortfolioDraft(prev => ({ ...prev, mediaId: first.id, imageUrl: first.url }));
        notify('success', 'Portfolio card image uploaded.');
      } else {
        notify('success', `${uploaded.length} image(s) uploaded to Media Library.`);
      }

      const mediaRes = await api('/api/admin/media');
      const mediaJson = await mediaRes.json();
      if (mediaRes.ok) setMedia(mediaJson.data || []);
    } catch (error) {
      notify('error', error.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteMedia(id) {
    setSaving(true);
    try {
      const res = await api(`/api/admin/media/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete image');
      setMedia(prev => prev.filter(m => m.id !== id));
      notify('success', 'Image deleted from Media Library.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveHeaderSettings(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api('/api/admin/content/header', {
        method: 'PUT',
        body: JSON.stringify(headerForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save header contact settings');
      setHeaderForm({
        brandName: json.data?.brandName ?? 'ASHWeb',
        brandShort: json.data?.brandShort ?? 'A',
        phone: json.data?.phone ?? CONTACT.phone,
        whatsapp: json.data?.whatsapp ?? CONTACT.whatsapp,
        email: json.data?.email ?? CONTACT.email,
        location: json.data?.location ?? 'Remote & Multi-Region IT Services',
        workingHours: json.data?.workingHours ?? 'Mon–Sat, 9:00 AM – 8:00 PM IST',
        showPhoneInHeader: json.data?.showPhoneInHeader !== false,
        ctaLabel: json.data?.ctaLabel ?? '',
        whatsappLabel: json.data?.whatsappLabel ?? '',
        navLinks: Array.isArray(json.data?.navLinks) && json.data.navLinks.length > 0 ? json.data.navLinks : DEFAULT_NAV_LINKS,
        socialLinks: {
          ...DEFAULT_SOCIAL_LINKS,
          ...(json.data?.socialLinks || {})
        }
      });
      notify('success', 'Header navigation, contact details, and social media URLs updated live.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveHeroCopy(e) {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await api('/api/admin/content/hero', {
        method: 'PUT',
        body: JSON.stringify({
          ...heroCopy,
          slides: heroSlides
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save Hero content');
      setHeroSlides(json.data?.slides || heroSlides);
      notify('success', 'Hero content and slides saved.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  function openNewSlideModal() {
    setSlideDraft({ ...EMPTY_HERO_SLIDE });
    setSlideModalOpen(true);
  }

  function openEditSlideModal(slide) {
    setSlideDraft({
      id: slide.id || '',
      mediaId: slide.mediaId || '',
      imageUrl: slide.imageUrl || '',
      title: slide.title || '',
      badge: slide.badge || 'Live Demo',
      projectType: slide.projectType || '',
      description: slide.description || '',
      techTagsText: Array.isArray(slide.techTags) ? slide.techTags.join(', ') : '',
      ctaLabel: slide.ctaLabel || 'Open Demo & Contact Form',
      demoUrl: slide.demoUrl || '',
      isActive: slide.isActive !== false
    });
    setSlideModalOpen(true);
  }

  async function saveSlideDraft(e) {
    e.preventDefault();
    if (!slideDraft.title.trim() && !slideDraft.imageUrl.trim()) {
      notify('error', 'Please add a slide title or upload/select an image.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        mediaId: slideDraft.mediaId || undefined,
        imageUrl: slideDraft.imageUrl.trim(),
        title: slideDraft.title.trim(),
        badge: slideDraft.badge.trim() || 'Live Demo',
        projectType: slideDraft.projectType.trim(),
        description: slideDraft.description.trim(),
        techTags: slideDraft.techTagsText.split(',').map(s => s.trim()).filter(Boolean),
        ctaLabel: slideDraft.ctaLabel.trim() || 'Open Demo & Contact Form',
        demoUrl: slideDraft.demoUrl.trim(),
        isActive: slideDraft.isActive !== false
      };

      const isEdit = Boolean(slideDraft.id);
      const endpoint = isEdit
        ? `/api/admin/content/hero/items/${slideDraft.id}`
        : '/api/admin/content/hero/items';
      const res = await api(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save Hero slide');
      setHeroSlides(json.section?.slides || []);
      setSlideModalOpen(false);
      notify('success', isEdit ? 'Hero slide updated.' : 'New Hero slide added.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteHeroSlide(slideId) {
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/hero/items/${slideId}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete Hero slide');
      setHeroSlides(json.section?.slides || heroSlides.filter(s => s.id !== slideId));
      notify('success', 'Hero slide deleted.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function moveHeroSlide(index, delta) {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= heroSlides.length) return;
    const nextSlides = [...heroSlides];
    const [moved] = nextSlides.splice(index, 1);
    nextSlides.splice(targetIndex, 0, moved);
    setHeroSlides(nextSlides);
    setSaving(true);
    try {
      const res = await api('/api/admin/content/hero', {
        method: 'PUT',
        body: JSON.stringify({ ...heroCopy, slides: nextSlides })
      });
      if (!res.ok) throw new Error('Failed to reorder Hero slides');
      notify('success', 'Hero slide order updated.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  function openNewPortfolioModal() {
    setPortfolioDraft({ ...EMPTY_PORTFOLIO_ITEM });
    setPortfolioModalOpen(true);
  }

  function openEditPortfolioModal(item) {
    setPortfolioDraft({
      id: item.id || '',
      mediaId: item.mediaId || '',
      imageUrl: item.imageUrl || '',
      category: item.category || '',
      city: item.city || '',
      client: item.client || '',
      title: item.title || '',
      result: item.result || '',
      metric: item.metric || '',
      tagsText: Array.isArray(item.tags) ? item.tags.join(', ') : '',
      gradient: item.gradient || GRADIENT_PRESETS[0].value,
      emoji: item.emoji || '💻',
      isActive: item.isActive !== false
    });
    setPortfolioModalOpen(true);
  }

  async function savePortfolioDraft(e) {
    e.preventDefault();
    if (!portfolioDraft.title.trim() || !portfolioDraft.client.trim()) {
      notify('error', 'Client/Brand name and Project Title are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        mediaId: portfolioDraft.mediaId || undefined,
        imageUrl: portfolioDraft.imageUrl.trim(),
        category: portfolioDraft.category.trim(),
        city: portfolioDraft.city.trim(),
        client: portfolioDraft.client.trim(),
        title: portfolioDraft.title.trim(),
        result: portfolioDraft.result.trim(),
        metric: portfolioDraft.metric.trim(),
        tags: portfolioDraft.tagsText.split(',').map(s => s.trim()).filter(Boolean),
        gradient: portfolioDraft.gradient || GRADIENT_PRESETS[0].value,
        emoji: portfolioDraft.emoji.trim() || '💻',
        isActive: portfolioDraft.isActive !== false
      };

      const isEdit = Boolean(portfolioDraft.id);
      const endpoint = isEdit
        ? `/api/admin/content/portfolio/items/${portfolioDraft.id}`
        : '/api/admin/content/portfolio/items';
      const res = await api(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save Portfolio card');
      setPortfolioItems(json.section?.items || []);
      setPortfolioModalOpen(false);
      notify('success', isEdit ? 'Portfolio card updated.' : 'New Portfolio card created.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deletePortfolioItem(itemId) {
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/portfolio/items/${itemId}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete Portfolio card');
      setPortfolioItems(json.section?.items || portfolioItems.filter(i => i.id !== itemId));
      notify('success', 'Portfolio card deleted.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function togglePortfolioItemActive(item) {
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/portfolio/items/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...item, isActive: item.isActive === false })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update status');
      setPortfolioItems(json.section?.items || []);
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function movePortfolioItem(index, delta) {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= portfolioItems.length) return;
    const nextItems = [...portfolioItems];
    const [moved] = nextItems.splice(index, 1);
    nextItems.splice(targetIndex, 0, moved);
    setPortfolioItems(nextItems);
    setSaving(true);
    try {
      const res = await api('/api/admin/content/portfolio', {
        method: 'PUT',
        body: JSON.stringify({ items: nextItems })
      });
      if (!res.ok) throw new Error('Failed to reorder Portfolio cards');
      notify('success', 'Portfolio card order updated.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function addMediaToHeroSlide(mediaItem) {
    setSaving(true);
    try {
      const res = await api('/api/admin/content/hero/items', {
        method: 'POST',
        body: JSON.stringify({
          mediaId: mediaItem.id,
          imageUrl: mediaItem.url,
          title: mediaItem.alt || mediaItem.filename.replace(/\.[^.]+$/, ''),
          badge: 'Live Demo',
          description: heroCopy.subtitle || translations.en.hero.subtitle,
          techTags: ['Next.js', 'React', 'Node.js'],
          ctaLabel: 'Open Demo & Contact Form',
          isActive: true
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to add image to Hero');
      setHeroSlides(json.section?.slides || []);
      notify('success', `Added "${mediaItem.filename}" to Hero slides.`);
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  function copyMediaUrl(item) {
    const full = resolveMediaUrl(item.url);
    navigator.clipboard?.writeText(full).catch(() => {});
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(''), 1800);
  }

  async function saveServicesCopy(e) {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await api('/api/admin/content/services', {
        method: 'PUT',
        body: JSON.stringify({ ...servicesCopy, items: serviceItems })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save IT Services heading');
      setServiceItems(json.data?.items || serviceItems);
      notify('success', 'IT Services section headings saved.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function seedDefaultServices() {
    setSaving(true);
    try {
      const seeded = translations.en.services.items.map((title, idx) => ({
        id: `srv-${Date.now()}-${idx}`,
        title,
        badge: 'IT Service',
        desc: '',
        deliverables: [],
        isActive: true
      }));
      const res = await api('/api/admin/content/services', {
        method: 'PUT',
        body: JSON.stringify({ ...servicesCopy, items: seeded })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to import default IT services');
      setServiceItems(json.data?.items || seeded);
      notify('success', 'Default IT Services imported. You can now edit, reorder, or delete any item.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  function openNewServiceModal() {
    setServiceDraft({ ...EMPTY_SERVICE_ITEM });
    setServiceModalOpen(true);
  }

  function openEditServiceModal(item) {
    setServiceDraft({
      id: item.id || '',
      title: item.title || item.name || '',
      badge: item.badge || '',
      desc: item.desc || '',
      deliverablesText: Array.isArray(item.deliverables) ? item.deliverables.join('\n') : '',
      isActive: item.isActive !== false
    });
    setServiceModalOpen(true);
  }

  async function saveServiceDraft(e) {
    e.preventDefault();
    if (!serviceDraft.title.trim()) {
      notify('error', 'Service title is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: serviceDraft.title.trim(),
        badge: serviceDraft.badge.trim(),
        desc: serviceDraft.desc.trim(),
        deliverables: serviceDraft.deliverablesText.split('\n').map(s => s.trim()).filter(Boolean),
        isActive: serviceDraft.isActive !== false
      };
      const isEdit = Boolean(serviceDraft.id);
      const endpoint = isEdit
        ? `/api/admin/content/services/items/${serviceDraft.id}`
        : '/api/admin/content/services/items';
      const res = await api(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save IT Service');
      setServiceItems(json.section?.items || []);
      setServiceModalOpen(false);
      notify('success', isEdit ? 'IT Service updated.' : 'IT Service added.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteServiceItem(itemId) {
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/services/items/${itemId}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete IT Service');
      setServiceItems(json.section?.items || serviceItems.filter(s => s.id !== itemId));
      notify('success', 'IT Service deleted.');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleServiceActive(item) {
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/services/items/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: item.isActive === false })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update status');
      setServiceItems(json.section?.items || []);
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function moveServiceItem(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= serviceItems.length) return;
    const next = [...serviceItems];
    [next[index], next[target]] = [next[target], next[index]];
    setServiceItems(next);
    setSaving(true);
    try {
      const res = await api('/api/admin/content/services', {
        method: 'PUT',
        body: JSON.stringify({ ...servicesCopy, items: next })
      });
      if (!res.ok) throw new Error('Failed to reorder IT Services');
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  const activePreviewSlides = heroSlides.filter(s => s && s.isActive !== false);
  const safePreviewIndex = activePreviewSlides.length ? previewSlideIndex % activePreviewSlides.length : 0;
  const previewSlide = activePreviewSlides[safePreviewIndex] || null;

  return (
    <section className="space-y-6">
      {/* Header Banner & Section Tabs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Website Content, Images & Header Manager</h1>
            <p className="mt-1 text-sm text-slate-500">
              Full CRUD for Hero multi-image demos, Portfolio showcase cards, Media Library, and live Header phone/WhatsApp number.
            </p>
          </div>
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {[
            { id: 'hero', label: `Hero Multi-Image & Demo (${heroSlides.length})`, icon: Sparkles },
            { id: 'services', label: `IT Services (${serviceItems.length})`, icon: Layers },
            { id: 'portfolio', label: `Projects / Portfolio (${portfolioItems.length})`, icon: Layers },
            { id: 'header', label: 'Header, Contact & Social', icon: Phone },
            { id: 'media', label: `Media Library (${media.length})`, icon: ImageIcon }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {message.text && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            message.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          <span>{message.text}</span>
          <button type="button" onClick={() => setMessage({ type: '', text: '' })} className="p-1 opacity-70 hover:opacity-100 cursor-pointer">
            <X size={15} />
          </button>
        </div>
      )}

      {/* TAB 1: DYNAMIC HEADER, NAVIGATION, CONTACT & SOCIAL LINKS */}
      {activeTab === 'header' && (
        <form onSubmit={saveHeaderSettings} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-8">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Dynamic Header, Contact & Social Media Settings</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage brand identity, header navigation links, contact information, and social media URLs dynamically across the website.
            </p>
          </div>

          {/* Brand & Header Controls */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">Brand & Header Actions</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={headerForm.brandName}
                  onChange={e => setHeaderForm(prev => ({ ...prev, brandName: e.target.value }))}
                  placeholder="ASHWeb"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Logo Monogram (1-2 chars)
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={headerForm.brandShort}
                  onChange={e => setHeaderForm(prev => ({ ...prev, brandShort: e.target.value }))}
                  placeholder="A"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  WhatsApp Button Label
                </label>
                <input
                  type="text"
                  value={headerForm.whatsappLabel}
                  onChange={e => setHeaderForm(prev => ({ ...prev, whatsappLabel: e.target.value }))}
                  placeholder="WhatsApp Us (default)"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Primary Header CTA Label
                </label>
                <input
                  type="text"
                  value={headerForm.ctaLabel}
                  onChange={e => setHeaderForm(prev => ({ ...prev, ctaLabel: e.target.value }))}
                  placeholder="Request IT Service (default)"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">Contact & Support Details</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Display Phone Number
                </label>
                <input
                  type="text"
                  value={headerForm.phone}
                  onChange={e => setHeaderForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  WhatsApp Number (digits with country code)
                </label>
                <input
                  type="text"
                  value={headerForm.whatsapp}
                  onChange={e => setHeaderForm(prev => ({ ...prev, whatsapp: e.target.value.replace(/[^\d]/g, '') }))}
                  placeholder="919876543210"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={headerForm.email}
                  onChange={e => setHeaderForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="contact@ashwebsite.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Service Region / Location
                </label>
                <input
                  type="text"
                  value={headerForm.location}
                  onChange={e => setHeaderForm(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Remote & Multi-Region IT Services"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Working Hours
                </label>
                <input
                  type="text"
                  value={headerForm.workingHours}
                  onChange={e => setHeaderForm(prev => ({ ...prev, workingHours: e.target.value }))}
                  placeholder="Mon–Sat, 9:00 AM – 8:00 PM IST"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={headerForm.showPhoneInHeader}
                    onChange={e => setHeaderForm(prev => ({ ...prev, showPhoneInHeader: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span className="text-sm font-semibold text-slate-800">Show phone number in Header</span>
                </label>
              </div>
            </div>
          </div>

          {/* Social Media URLs */}
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">Social Media URLs (Leave blank to hide)</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { key: 'instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/yourhandle' },
                { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/company/yourcompany' },
                { key: 'github', label: 'GitHub URL', placeholder: 'https://github.com/yourorg' },
                { key: 'twitter', label: 'X / Twitter URL', placeholder: 'https://x.com/yourhandle' },
                { key: 'youtube', label: 'YouTube URL', placeholder: 'https://youtube.com/@yourchannel' },
                { key: 'facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/yourpage' }
              ].map(soc => (
                <div key={soc.key}>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    {soc.label}
                  </label>
                  <input
                    type="url"
                    value={headerForm.socialLinks?.[soc.key] || ''}
                    onChange={e => setHeaderForm(prev => ({
                      ...prev,
                      socialLinks: {
                        ...(prev.socialLinks || {}),
                        [soc.key]: e.target.value
                      }
                    }))}
                    placeholder={soc.placeholder}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Header Navigation Links */}
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">Dynamic Header Navigation Links</h3>
                <p className="text-xs text-slate-500 mt-0.5">Add, edit, toggle, reorder, or remove navigation links shown in the top Header.</p>
              </div>
              <button
                type="button"
                onClick={() => setHeaderForm(prev => ({
                  ...prev,
                  navLinks: [...(prev.navLinks || []), { to: '/contact', labelEn: 'New Link', labelHi: 'नया लिंक', enabled: true }]
                }))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
              >
                <Plus size={14} />
                <span>Add Nav Link</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {(headerForm.navLinks || []).map((navItem, idx) => (
                <div key={idx} className="grid gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-12 items-center">
                  <input
                    type="text"
                    value={navItem.labelEn || ''}
                    onChange={e => {
                      const next = [...headerForm.navLinks];
                      next[idx] = { ...next[idx], labelEn: e.target.value };
                      setHeaderForm(prev => ({ ...prev, navLinks: next }));
                    }}
                    placeholder="English Label"
                    className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                  />
                  <input
                    type="text"
                    value={navItem.labelHi || ''}
                    onChange={e => {
                      const next = [...headerForm.navLinks];
                      next[idx] = { ...next[idx], labelHi: e.target.value };
                      setHeaderForm(prev => ({ ...prev, navLinks: next }));
                    }}
                    placeholder="Hindi Label"
                    className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                  />
                  <input
                    type="text"
                    value={navItem.to || ''}
                    onChange={e => {
                      const next = [...headerForm.navLinks];
                      next[idx] = { ...next[idx], to: e.target.value };
                      setHeaderForm(prev => ({ ...prev, navLinks: next }));
                    }}
                    placeholder="/services or https://..."
                    className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-mono outline-none focus:border-blue-500"
                  />
                  <div className="sm:col-span-3 flex items-center justify-end gap-1.5">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 mr-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={navItem.enabled !== false}
                        onChange={e => {
                          const next = [...headerForm.navLinks];
                          next[idx] = { ...next[idx], enabled: e.target.checked };
                          setHeaderForm(prev => ({ ...prev, navLinks: next }));
                        }}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      <span>Show</span>
                    </label>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        const next = [...headerForm.navLinks];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        setHeaderForm(prev => ({ ...prev, navLinks: next }));
                      }}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === headerForm.navLinks.length - 1}
                      onClick={() => {
                        const next = [...headerForm.navLinks];
                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                        setHeaderForm(prev => ({ ...prev, navLinks: next }));
                      }}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={headerForm.navLinks.length <= 1}
                      onClick={() => {
                        const next = headerForm.navLinks.filter((_, i) => i !== idx);
                        setHeaderForm(prev => ({ ...prev, navLinks: next }));
                      }}
                      className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-30 cursor-pointer"
                      title="Remove Link"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Save Header, Contact & Social Settings'}</span>
          </button>
        </form>
      )}

      {/* TAB 2: HERO MULTI-IMAGE + LIVE DEMO PREVIEW */}
      {activeTab === 'hero' && (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7 space-y-6">
            {/* Multiple Hero Slides CRUD */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Hero Demo Images & Slides (Multiple)</h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-500">
                    Upload multiple images and add demo content. Clicking any slide on the live site opens its demo & Contact Form.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer">
                    <Upload size={14} />
                    <span>{uploading ? 'Uploading...' : 'Bulk Upload Images'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      onChange={e => handleMultiImageUpload(e, 'hero_slides')}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={openNewSlideModal}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add Hero Slide</span>
                  </button>
                </div>
              </div>

              {heroSlides.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                  No custom hero slides yet. Click <strong>Bulk Upload Images</strong> or <strong>Add Hero Slide</strong> to create a multi-image Hero showcase.
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {heroSlides.map((slide, idx) => (
                    <div
                      key={slide.id || idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100 border border-slate-200">
                          {slide.imageUrl ? (
                            <img src={resolveMediaUrl(slide.imageUrl)} alt={slide.title || 'Slide'} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">No Image</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-bold text-slate-900">{slide.title || `Slide #${idx + 1}`}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${slide.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                              {slide.isActive !== false ? 'Active' : 'Hidden'}
                            </span>
                          </div>
                          {slide.projectType && <div className="text-[11px] font-semibold text-blue-600">{slide.projectType}</div>}
                          <p className="truncate text-xs text-slate-500">{slide.description || 'No description'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button type="button" onClick={() => moveHeroSlide(idx, -1)} disabled={idx === 0} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer" title="Move Up">
                          <ArrowUp size={14} />
                        </button>
                        <button type="button" onClick={() => moveHeroSlide(idx, 1)} disabled={idx === heroSlides.length - 1} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer" title="Move Down">
                          <ArrowDown size={14} />
                        </button>
                        <button type="button" onClick={() => openEditSlideModal(slide)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1">
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>
                        <button type="button" onClick={() => deleteHeroSlide(slide.id)} className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer inline-flex items-center gap-1">
                          <Trash2 size={13} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Hero Copy Editor */}
            <form onSubmit={saveHeroCopy} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Hero Headlines & CTA Content</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Write custom Hero text below (leave blank to use default copy). Live Demo Preview updates as you type.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input type="text" placeholder="Top Badge (e.g. Trusted by Businesses)" value={heroCopy.tag} onChange={e => setHeroCopy(prev => ({ ...prev, tag: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
                <input type="text" placeholder="Headline Line 1" value={heroCopy.titleLine1} onChange={e => setHeroCopy(prev => ({ ...prev, titleLine1: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
                <input type="text" placeholder="Highlighted Headline (Blue Gradient)" value={heroCopy.titleHighlight} onChange={e => setHeroCopy(prev => ({ ...prev, titleHighlight: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
                <input type="text" placeholder="Headline Line 2" value={heroCopy.titleLine2} onChange={e => setHeroCopy(prev => ({ ...prev, titleLine2: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
                <input type="text" placeholder="Primary CTA Button Label" value={heroCopy.primaryCta} onChange={e => setHeroCopy(prev => ({ ...prev, primaryCta: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
                <input type="text" placeholder="Secondary CTA Button Label" value={heroCopy.secondaryCta} onChange={e => setHeroCopy(prev => ({ ...prev, secondaryCta: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
                <input type="text" placeholder="WhatsApp CTA Label" value={heroCopy.whatsappCta} onChange={e => setHeroCopy(prev => ({ ...prev, whatsappCta: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
                <input type="text" placeholder="Value Summary Line" value={heroCopy.valuePill} onChange={e => setHeroCopy(prev => ({ ...prev, valuePill: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              </div>
              <textarea rows={3} placeholder="Hero Subtitle / Description..." value={heroCopy.subtitle} onChange={e => setHeroCopy(prev => ({ ...prev, subtitle: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer">
                <Save size={16} />
                <span>{saving ? 'Saving...' : 'Save Hero Copy & Slides'}</span>
              </button>
            </form>
          </div>

          {/* Live Hero Demo Preview */}
          <div className="xl:col-span-5">
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Eye size={14} />
                  <span>Live Hero Demo Preview</span>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  Real-time preview
                </span>
              </div>

              <div className="mt-4 space-y-2">
                <span className="inline-block rounded-full bg-blue-500/20 px-2.5 py-1 text-[10px] font-bold text-blue-200">
                  {heroCopy.tag || translations.en.hero.tag}
                </span>
                <h3 className="text-xl font-extrabold leading-tight">
                  {heroCopy.titleLine1 || translations.en.hero.titleLine1}{' '}
                  <span className="text-cyan-400">{heroCopy.titleHighlight || translations.en.hero.titleHighlight}</span>{' '}
                  {heroCopy.titleLine2 || translations.en.hero.titleLine2}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {heroCopy.subtitle || translations.en.hero.subtitle}
                </p>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                {previewSlide ? (
                  <>
                    <div className="aspect-[16/10] w-full bg-slate-800 relative">
                      {previewSlide.imageUrl ? (
                        <img src={resolveMediaUrl(previewSlide.imageUrl)} alt={previewSlide.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">No Image</div>
                      )}
                      <span className="absolute top-2 right-2 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        {previewSlide.badge || 'Live Demo'}
                      </span>
                    </div>
                    <div className="p-3 space-y-1.5">
                      <div className="text-sm font-bold text-white">{previewSlide.title}</div>
                      <p className="text-xs text-slate-300 line-clamp-2">{previewSlide.description}</p>
                      <div className="pt-1 flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-cyan-300">
                          {previewSlide.ctaLabel || 'Open Demo & Contact Form'} →
                        </span>
                        {activePreviewSlides.length > 1 && (
                          <div className="flex gap-1">
                            {activePreviewSlides.map((s, idx) => (
                              <button
                                key={s.id || idx}
                                type="button"
                                onClick={() => setPreviewSlideIndex(idx)}
                                className={`h-2 w-2 rounded-full cursor-pointer ${idx === safePreviewIndex ? 'bg-cyan-400' : 'bg-slate-600'}`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="p-6 text-center text-xs text-slate-400">
                    Add Hero slides on the left to preview your rotating image demo showcase here.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PORTFOLIO / CLIENT SUCCESS STORIES CRUD */}
      {activeTab === 'portfolio' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Portfolio / Client Success Stories (Visual CRUD)</h2>
              <p className="mt-1 text-sm text-slate-500">
                Create, edit, upload images, reorder, hide, or delete Portfolio cards dynamically.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openNewPortfolioModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Plus size={16} />
                <span>Add Portfolio Card</span>
              </button>
            </div>
          </div>

          {portfolioItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">No dynamic Portfolio cards saved in database yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Click <strong>Add Portfolio Card</strong> to create a dynamic project card with your own image and details.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {portfolioItems.map((item, idx) => (
                <div key={item.id || idx} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div>
                    <div className={`relative h-36 overflow-hidden rounded-xl bg-gradient-to-br ${item.gradient || GRADIENT_PRESETS[0].value} flex items-center justify-center mb-3`}>
                      {item.imageUrl ? (
                        <img src={resolveMediaUrl(item.imageUrl)} alt={item.title} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-5xl">{item.emoji || '💻'}</span>
                      )}
                      {item.category && (
                        <span className="absolute top-2 left-2 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold text-white">
                          {item.category}
                        </span>
                      )}
                      {item.city && (
                        <span className="absolute bottom-2 right-2 rounded-md bg-black/55 px-2 py-0.5 text-[10px] text-white">
                          {item.city}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 truncate">{item.client}</span>
                      <button
                        type="button"
                        onClick={() => togglePortfolioItemActive(item)}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                          item.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {item.isActive !== false ? 'Active' : 'Paused'}
                      </button>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">{item.title}</h3>
                    {item.result && <p className="mt-1 text-xs font-medium text-emerald-700">{item.result}</p>}
                    {Array.isArray(item.tags) && item.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {item.tags.map((tg, tIdx) => (
                          <span key={tIdx} className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">{tg}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex gap-1">
                      <button type="button" onClick={() => movePortfolioItem(idx, -1)} disabled={idx === 0} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer" title="Move Left / Up">
                        <ArrowUp size={13} />
                      </button>
                      <button type="button" onClick={() => movePortfolioItem(idx, 1)} disabled={idx === portfolioItems.length - 1} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer" title="Move Right / Down">
                        <ArrowDown size={13} />
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => openEditPortfolioModal(item)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1">
                        <Edit3 size={12} />
                        <span>Edit</span>
                      </button>
                      <button type="button" onClick={() => deletePortfolioItem(item.id)} className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer inline-flex items-center gap-1">
                        <Trash2 size={12} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: DYNAMIC IT SERVICES CRUD */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">IT Services (Dynamic CRUD)</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage the IT services shown on your landing page and /services page.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {serviceItems.length === 0 && (
                  <button
                    type="button"
                    onClick={seedDefaultServices}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs sm:text-sm font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                  >
                    <span>Import Default IT Services</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={openNewServiceModal}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Add IT Service</span>
                </button>
              </div>
            </div>

            {serviceItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <p className="text-sm font-semibold text-slate-700">No custom IT services saved in database yet (default IT services are shown).</p>
                <p className="mt-1 text-xs text-slate-500">
                  Click <strong>Import Default IT Services</strong> to customize them or <strong>Add IT Service</strong> to create your own list.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {serviceItems.map((srv, idx) => (
                  <div key={srv.id || idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 hover:border-blue-300 transition-colors">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{srv.title || srv.name}</span>
                        {srv.badge && (
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">{srv.badge}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleServiceActive(srv)}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                            srv.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {srv.isActive !== false ? 'Active' : 'Hidden'}
                        </button>
                      </div>
                      {srv.desc && <p className="mt-1 text-xs text-slate-500 line-clamp-1">{srv.desc}</p>}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button type="button" onClick={() => moveServiceItem(idx, -1)} disabled={idx === 0 || saving} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer" title="Move Up">
                        <ArrowUp size={13} />
                      </button>
                      <button type="button" onClick={() => moveServiceItem(idx, 1)} disabled={idx === serviceItems.length - 1 || saving} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer" title="Move Down">
                        <ArrowDown size={13} />
                      </button>
                      <button type="button" onClick={() => openEditServiceModal(srv)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1">
                        <Edit3 size={12} />
                        <span>Edit</span>
                      </button>
                      <button type="button" onClick={() => deleteServiceItem(srv.id)} disabled={saving} className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer inline-flex items-center gap-1">
                        <Trash2 size={12} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={saveServicesCopy} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">IT Services Section Headings</h3>
              <p className="mt-0.5 text-xs text-slate-500">Leave blank to use default section headings.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="text" placeholder="Section Tag" value={servicesCopy.tag} onChange={e => setServicesCopy(prev => ({ ...prev, tag: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Heading" value={servicesCopy.title} onChange={e => setServicesCopy(prev => ({ ...prev, title: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Highlighted Heading" value={servicesCopy.titleHighlight} onChange={e => setServicesCopy(prev => ({ ...prev, titleHighlight: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500 sm:col-span-2" />
            </div>
            <textarea rows={2} placeholder="Services subtitle..." value={servicesCopy.subtitle} onChange={e => setServicesCopy(prev => ({ ...prev, subtitle: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer">
              <Save size={15} />
              <span>{saving ? 'Saving...' : 'Save Services Headings'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: MEDIA LIBRARY CRUD */}
      {activeTab === 'media' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Uploaded Images / Media Library</h2>
              <p className="mt-1 text-sm text-slate-500">
                Upload images once and reuse or delete them across Hero Demo Slides and Portfolio Cards.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 cursor-pointer">
              <Upload size={15} />
              <span>{uploading ? 'Uploading...' : 'Upload Image(s)'}</span>
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={e => handleMultiImageUpload(e, 'library')}
              />
            </label>
          </div>

          {media.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
              No uploaded images yet. Click <strong>Upload Image(s)</strong> to upload PNG, JPG, WEBP, or GIF files.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {media.map(item => (
                <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="h-36 bg-slate-100">
                    <img src={resolveMediaUrl(item.url)} alt={item.alt || item.filename} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="truncate text-xs font-bold text-slate-800">{item.filename}</div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => addMediaToHeroSlide(item)}
                        className="flex-1 rounded-lg bg-slate-900 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        + Hero Slide
                      </button>
                      <button
                        type="button"
                        onClick={() => copyMediaUrl(item)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        title="Copy image URL"
                      >
                        {copiedId === item.id ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMedia(item.id)}
                        className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete image"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL: CREATE / EDIT HERO SLIDE */}
      {slideModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs" onClick={() => setSlideModalOpen(false)}>
          <form onSubmit={saveSlideDraft} onClick={e => e.stopPropagation()} className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">{slideDraft.id ? 'Edit Hero Demo Slide' : 'Add New Hero Demo Slide'}</h3>
              <button type="button" onClick={() => setSlideModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"><X size={18} /></button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {slideDraft.imageUrl && (
                <img src={resolveMediaUrl(slideDraft.imageUrl)} alt="Preview" className="h-24 w-40 rounded-xl border border-slate-200 object-cover" />
              )}
              <div className="space-y-2 flex-1 min-w-[200px]">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer">
                  <Upload size={14} />
                  <span>{uploading ? 'Uploading...' : 'Upload Slide Image'}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={e => handleMultiImageUpload(e, 'slide_draft')} />
                </label>
                <input
                  type="text"
                  placeholder="Or paste image URL..."
                  value={slideDraft.imageUrl}
                  onChange={e => setSlideDraft(prev => ({ ...prev, imageUrl: e.target.value, mediaId: '' }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {media.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Pick from Media Library</div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {media.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSlideDraft(prev => ({ ...prev, mediaId: m.id, imageUrl: m.url }))}
                      className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer ${slideDraft.mediaId === m.id ? 'border-blue-600' : 'border-slate-200'}`}
                    >
                      <img src={resolveMediaUrl(m.url)} alt={m.filename} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <input type="text" placeholder="Demo Title * (e.g. College ERP Portal)" value={slideDraft.title} onChange={e => setSlideDraft(prev => ({ ...prev, title: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Project Type (pre-fills Contact Form)" value={slideDraft.projectType} onChange={e => setSlideDraft(prev => ({ ...prev, projectType: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Badge (e.g. Live Demo)" value={slideDraft.badge} onChange={e => setSlideDraft(prev => ({ ...prev, badge: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="CTA Label (e.g. Open Demo & Contact Form)" value={slideDraft.ctaLabel} onChange={e => setSlideDraft(prev => ({ ...prev, ctaLabel: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Tech Tags (comma separated)" value={slideDraft.techTagsText} onChange={e => setSlideDraft(prev => ({ ...prev, techTagsText: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Optional External Demo URL" value={slideDraft.demoUrl} onChange={e => setSlideDraft(prev => ({ ...prev, demoUrl: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
            </div>

            <textarea rows={3} placeholder="Demo content / description shown when customer views this Hero slide..." value={slideDraft.description} onChange={e => setSlideDraft(prev => ({ ...prev, description: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" checked={slideDraft.isActive !== false} onChange={e => setSlideDraft(prev => ({ ...prev, isActive: e.target.checked }))} />
              <span>Visible on live Hero section</span>
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setSlideModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer">
                {saving ? 'Saving...' : 'Save Hero Slide'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CREATE / EDIT PORTFOLIO CARD */}
      {portfolioModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs" onClick={() => setPortfolioModalOpen(false)}>
          <form onSubmit={savePortfolioDraft} onClick={e => e.stopPropagation()} className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">{portfolioDraft.id ? 'Edit Portfolio Card' : 'Add Portfolio Card'}</h3>
              <button type="button" onClick={() => setPortfolioModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"><X size={18} /></button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {portfolioDraft.imageUrl && (
                <img src={resolveMediaUrl(portfolioDraft.imageUrl)} alt="Card preview" className="h-24 w-40 rounded-xl border border-slate-200 object-cover" />
              )}
              <div className="space-y-2 flex-1 min-w-[200px]">
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer">
                    <Upload size={14} />
                    <span>{uploading ? 'Uploading...' : 'Upload Card Image'}</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={e => handleMultiImageUpload(e, 'portfolio_draft')} />
                  </label>
                  {portfolioDraft.imageUrl && (
                    <button type="button" onClick={() => setPortfolioDraft(prev => ({ ...prev, imageUrl: '', mediaId: '' }))} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer">
                      Remove Image
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Or paste image URL (leave blank to use gradient + emoji)"
                  value={portfolioDraft.imageUrl}
                  onChange={e => setPortfolioDraft(prev => ({ ...prev, imageUrl: e.target.value, mediaId: '' }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {media.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Pick from Media Library</div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {media.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPortfolioDraft(prev => ({ ...prev, mediaId: m.id, imageUrl: m.url }))}
                      className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer ${portfolioDraft.mediaId === m.id ? 'border-emerald-600' : 'border-slate-200'}`}
                    >
                      <img src={resolveMediaUrl(m.url)} alt={m.filename} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <input type="text" required placeholder="Client / Solution Name *" value={portfolioDraft.client} onChange={e => setPortfolioDraft(prev => ({ ...prev, client: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" required placeholder="Project Title *" value={portfolioDraft.title} onChange={e => setPortfolioDraft(prev => ({ ...prev, title: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Category (e.g. Education IT)" value={portfolioDraft.category} onChange={e => setPortfolioDraft(prev => ({ ...prev, category: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="City / Scope (e.g. Custom Software)" value={portfolioDraft.city} onChange={e => setPortfolioDraft(prev => ({ ...prev, city: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Result Highlight" value={portfolioDraft.result} onChange={e => setPortfolioDraft(prev => ({ ...prev, result: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Impact / Metric Line" value={portfolioDraft.metric} onChange={e => setPortfolioDraft(prev => ({ ...prev, metric: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Feature Tags (comma separated)" value={portfolioDraft.tagsText} onChange={e => setPortfolioDraft(prev => ({ ...prev, tagsText: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500 sm:col-span-2" />
              <select value={portfolioDraft.gradient} onChange={e => setPortfolioDraft(prev => ({ ...prev, gradient: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none bg-white">
                {GRADIENT_PRESETS.map(g => (
                  <option key={g.value} value={g.value}>{g.label}</option>
                ))}
              </select>
              <input type="text" placeholder="Fallback Emoji (e.g. 💻)" value={portfolioDraft.emoji} onChange={e => setPortfolioDraft(prev => ({ ...prev, emoji: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" checked={portfolioDraft.isActive !== false} onChange={e => setPortfolioDraft(prev => ({ ...prev, isActive: e.target.checked }))} />
              <span>Visible on public Portfolio section</span>
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setPortfolioModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer">
                {saving ? 'Saving...' : 'Save Portfolio Card'}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* MODAL: CREATE / EDIT IT SERVICE */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs" onClick={() => setServiceModalOpen(false)}>
          <form onSubmit={saveServiceDraft} onClick={e => e.stopPropagation()} className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">{serviceDraft.id ? 'Edit IT Service' : 'Add IT Service'}</h3>
              <button type="button" onClick={() => setServiceModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="text" required placeholder="Service Title *" value={serviceDraft.title} onChange={e => setServiceDraft(prev => ({ ...prev, title: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
              <input type="text" placeholder="Category Badge (e.g. Web Engineering)" value={serviceDraft.badge} onChange={e => setServiceDraft(prev => ({ ...prev, badge: e.target.value }))} className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
            </div>
            <textarea rows={3} placeholder="Service Description (optional)..." value={serviceDraft.desc} onChange={e => setServiceDraft(prev => ({ ...prev, desc: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
            <textarea rows={4} placeholder="Deliverables for /services page (one per line, optional)..." value={serviceDraft.deliverablesText} onChange={e => setServiceDraft(prev => ({ ...prev, deliverablesText: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500" />
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" checked={serviceDraft.isActive !== false} onChange={e => setServiceDraft(prev => ({ ...prev, isActive: e.target.checked }))} />
              <span>Visible on live Services section</span>
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setServiceModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer">
                {saving ? 'Saving...' : 'Save IT Service'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
