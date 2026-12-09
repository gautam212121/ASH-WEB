'use client';

import { useEffect, useState } from 'react';
import { API_BASE } from '../lib/api';

const api = (path, options = {}) => fetch(`${API_BASE}${path}`, {
  ...options,
  credentials: 'include',
  headers: options.body instanceof FormData ? options.headers : { 'Content-Type': 'application/json', ...options.headers }
});

export default function WebsiteContentPanel() {
  const [content, setContent] = useState({ hero: {}, portfolio: { items: [] } });
  const [media, setMedia] = useState([]);
  const [portfolioJson, setPortfolioJson] = useState('[]');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    const [contentResponse, mediaResponse] = await Promise.all([api('/api/admin/content'), api('/api/admin/media')]);
    const contentResult = await contentResponse.json();
    const mediaResult = await mediaResponse.json();
    setContent(contentResult.data || {});
    setPortfolioJson(JSON.stringify(contentResult.data?.portfolio?.items || [], null, 2));
    setMedia(mediaResult.data || []);
  }

  useEffect(() => {
    let active = true;
    Promise.all([api('/api/admin/content'), api('/api/admin/media')])
      .then(async ([contentResponse, mediaResponse]) => {
        const contentResult = await contentResponse.json();
        const mediaResult = await mediaResponse.json();
        if (!active) return;
        setContent(contentResult.data || {});
        setPortfolioJson(JSON.stringify(contentResult.data?.portfolio?.items || [], null, 2));
        setMedia(mediaResult.data || []);
      })
      .catch(error => {
        if (active) setMessage(error.message);
      });
    return () => { active = false; };
  }, []);

  async function uploadImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const response = await api('/api/admin/media', { method: 'POST', body: formData });
    const result = await response.json();
    if (!response.ok) return setMessage(result.error || 'Image upload failed');
    setMessage('Image uploaded. You can now use it in the hero or portfolio.');
    await load();
  }

  async function saveSection(key, value) {
    setSaving(true);
    const response = await api(`/api/admin/content/${key}`, { method: 'PUT', body: JSON.stringify(value) });
    const result = await response.json();
    setSaving(false);
    setMessage(response.ok ? 'Website content saved in MySQL.' : result.error || 'Save failed');
    if (response.ok) await load();
  }

  async function savePortfolio() {
    try {
      const items = JSON.parse(portfolioJson);
      if (!Array.isArray(items)) throw new Error('Portfolio must be a JSON array');
      await saveSection('portfolio', { items });
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="space-y-6">
      {message && <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{message}</div>}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Hero image</h2>
        <p className="mt-1 text-sm text-slate-500">Upload a new hero image and choose it for the homepage.</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            Upload image
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={uploadImage} />
          </label>
          {content.hero?.imageUrl && <img src={`${API_BASE}${content.hero.imageUrl}`} alt="Current hero" className="h-24 w-40 rounded-lg object-cover" />}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {media.map(item => (
            <button key={item.id} onClick={() => saveSection('hero', { mediaId: item.id, imageUrl: item.url })} className="flex items-center gap-3 rounded-lg border p-2 text-left hover:border-blue-500">
              <img src={`${API_BASE}${item.url}`} alt={item.alt || item.filename} className="h-14 w-20 rounded object-cover" />
              <span className="truncate text-xs font-medium">{item.filename}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Portfolio / Case Studies</h2>
        <p className="mt-1 text-sm text-slate-500">Edit cards as JSON. Add an uploaded image URL to any card using its media URL.</p>
        <textarea value={portfolioJson} onChange={event => setPortfolioJson(event.target.value)} className="mt-4 min-h-96 w-full rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-xs" />
        <button disabled={saving} onClick={savePortfolio} className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {saving ? 'Saving...' : 'Save portfolio in MySQL'}
        </button>
      </div>
    </section>
  );
}
