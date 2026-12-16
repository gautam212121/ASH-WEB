'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import { authFetch } from '../lib/api';

const api = (path, options = {}) => authFetch(path, options);

export const SECTION_CRUD_CONFIGS = {
  services: {
    key: 'services',
    label: 'IT Services',
    itemLabel: 'IT Service',
    description: 'Manage IT services displayed on the home Services section and /services page.',
    headerFields: [
      { key: 'tag', label: 'Section Tag', placeholder: 'e.g. IT Services & Other IT Categories' },
      { key: 'title', label: 'Heading', placeholder: 'e.g. Provided Strictly For IT Services —' },
      { key: 'titleHighlight', label: 'Highlighted Heading', placeholder: 'e.g. Multiple Technical Capabilities' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea', placeholder: 'Short description of your IT services...' }
    ],
    itemFields: [
      { key: 'title', label: 'Service Title *', required: true, placeholder: 'e.g. Custom Web Application Development' },
      { key: 'badge', label: 'Category Badge', placeholder: 'e.g. Web Engineering' },
      { key: 'desc', label: 'Description', type: 'textarea', placeholder: 'Technical details for this IT service...' },
      { key: 'deliverables', label: 'Deliverables (one per line)', type: 'lines', placeholder: 'Responsive UI\nREST APIs\nCloud Deployment' },
      { key: 'isActive', label: 'Visible on public website', type: 'checkbox', defaultValue: true }
    ],
    getItemTitle: item => item.title || item.name || 'Untitled Service',
    getItemSubtitle: item => item.desc || item.badge || ''
  },
  packages: {
    key: 'packages',
    label: 'Engagement Plans',
    itemLabel: 'Engagement Plan',
    description: 'Manage IT engagement models and pricing/scope cards on Home and /packages.',
    headerFields: [
      { key: 'tag', label: 'Section Tag', placeholder: 'e.g. IT Engagement Models' },
      { key: 'title', label: 'Heading', placeholder: 'e.g. Flexible IT Service' },
      { key: 'titleHighlight', label: 'Highlighted Heading', placeholder: 'e.g. Engagement & Delivery Models' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea', placeholder: 'Summary...' },
      { key: 'disclaimer', label: 'Bottom Disclaimer', placeholder: 'Scope finalized after requirement review...' }
    ],
    itemFields: [
      { key: 'name', label: 'Plan Name *', required: true, placeholder: 'e.g. Full-Stack Software & CRM/ERP' },
      { key: 'tier', label: 'Tier / Category', placeholder: 'e.g. Custom IT Platforms' },
      { key: 'price', label: 'Scope / Price Label', placeholder: 'e.g. Custom Scope' },
      { key: 'suffix', label: 'Suffix', placeholder: 'e.g. Project-Based' },
      { key: 'deliveryTime', label: 'Schedule Label', placeholder: 'e.g. Sprint-Based Delivery' },
      { key: 'suitable', label: 'Suitable For', type: 'textarea', placeholder: 'Who this IT engagement fits...' },
      { key: 'features', label: 'Included Features (one per line)', type: 'lines', placeholder: 'Next.js Frontend\nREST API + SQL\nRBAC Auth' },
      { key: 'popular', label: 'Highlight as Most Requested', type: 'checkbox', defaultValue: false },
      { key: 'isActive', label: 'Visible on public website', type: 'checkbox', defaultValue: true }
    ],
    getItemTitle: item => item.name || item.title || 'Untitled Plan',
    getItemSubtitle: item => [item.tier, item.price, item.deliveryTime].filter(Boolean).join(' • ')
  },
  testimonials: {
    key: 'testimonials',
    label: 'Standards & Reviews',
    itemLabel: 'Standard / Review',
    description: 'Manage engineering standards or client reviews displayed on Home and /reviews.',
    headerFields: [
      { key: 'tag', label: 'Section Tag', placeholder: 'e.g. IT Delivery Standards' },
      { key: 'title', label: 'Heading', placeholder: 'e.g. Engineering Principles Behind' },
      { key: 'titleHighlight', label: 'Highlighted Heading', placeholder: 'e.g. Every IT Solution We Build' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea', placeholder: 'Summary...' },
      { key: 'ratingText', label: 'Highlight Pill Text', placeholder: 'e.g. Provided strictly for IT services' }
    ],
    itemFields: [
      { key: 'author', label: 'Title / Author Name *', required: true, placeholder: 'e.g. Modular Architecture' },
      { key: 'designation', label: 'Subtitle / Role', placeholder: 'e.g. Maintainable Full-Stack Codebase' },
      { key: 'city', label: 'Domain / Location', placeholder: 'e.g. Engineering Standard' },
      { key: 'verified', label: 'Badge Text', placeholder: 'e.g. Code Quality' },
      { key: 'quote', label: 'Statement / Quote *', type: 'textarea', required: true, placeholder: 'Describe standard or review...' },
      { key: 'isActive', label: 'Visible on public website', type: 'checkbox', defaultValue: true }
    ],
    getItemTitle: item => item.author || item.title || 'Untitled Entry',
    getItemSubtitle: item => item.quote || item.description || ''
  },
  process: {
    key: 'process',
    label: 'Process Steps',
    itemLabel: 'Process Step',
    description: 'Manage workflow steps displayed on Home and /process.',
    headerFields: [
      { key: 'tag', label: 'Section Tag', placeholder: 'e.g. IT Delivery Workflow' },
      { key: 'title', label: 'Heading', placeholder: 'e.g. Structured Software &' },
      { key: 'titleHighlight', label: 'Highlighted Heading', placeholder: 'e.g. IT Service Delivery Process' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea', placeholder: 'Summary...' }
    ],
    itemFields: [
      { key: 'title', label: 'Step Title *', required: true, placeholder: 'e.g. 1. Requirement Analysis' },
      { key: 'time', label: 'Phase Badge', placeholder: 'e.g. Phase 1' },
      { key: 'desc', label: 'Step Description *', type: 'textarea', required: true, placeholder: 'What happens in this step...' },
      { key: 'deliverables', label: 'Deliverables (one per line)', type: 'lines', placeholder: 'Scope Document\nArchitecture Plan' },
      { key: 'isActive', label: 'Visible on public website', type: 'checkbox', defaultValue: true }
    ],
    getItemTitle: item => item.title || 'Untitled Step',
    getItemSubtitle: item => item.desc || ''
  },
  faq: {
    key: 'faq',
    label: 'FAQ',
    itemLabel: 'FAQ Item',
    description: 'Manage technical FAQs displayed on Home and /faq.',
    headerFields: [
      { key: 'tag', label: 'Section Tag', placeholder: 'e.g. IT Services FAQ' },
      { key: 'title', label: 'Heading', placeholder: 'e.g. Frequently Asked' },
      { key: 'titleHighlight', label: 'Highlighted Heading', placeholder: 'e.g. Technical Questions' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea', placeholder: 'Summary...' }
    ],
    itemFields: [
      { key: 'q', label: 'Question *', required: true, placeholder: 'e.g. What is the purpose of this project?' },
      { key: 'a', label: 'Answer *', type: 'textarea', required: true, placeholder: 'Clear answer...' },
      { key: 'isActive', label: 'Visible on public website', type: 'checkbox', defaultValue: true }
    ],
    getItemTitle: item => item.q || 'Untitled Question',
    getItemSubtitle: item => item.a || ''
  },
  trust: {
    key: 'trust',
    label: 'Trust & Domains',
    itemLabel: 'IT Domain Card',
    description: 'Manage the IT notice banner and IT domain badges below the Hero.',
    headerFields: [
      { key: 'notice', label: 'IT Services Notice Banner', type: 'textarea', placeholder: 'This project is provided for IT services only...' },
      { key: 'logosTitle', label: 'Domain Grid Heading', placeholder: 'e.g. Multiple IT Categories & Technical Domains Covered' }
    ],
    itemFields: [
      { key: 'name', label: 'Domain Name *', required: true, placeholder: 'e.g. Web Engineering' },
      { key: 'city', label: 'Focus Area', placeholder: 'e.g. Frontend & SSR' },
      { key: 'type', label: 'Tech Stack / Category', placeholder: 'e.g. Next.js / React' },
      { key: 'isActive', label: 'Visible on public website', type: 'checkbox', defaultValue: true }
    ],
    getItemTitle: item => item.name || 'Untitled Domain',
    getItemSubtitle: item => [item.city, item.type].filter(Boolean).join(' • ')
  }
};

function buildInitialDraft(config, item = null) {
  const draft = { id: item?.id || '' };
  for (const field of config.itemFields) {
    if (field.type === 'lines') {
      const val = item?.[field.key];
      draft[field.key] = Array.isArray(val) ? val.join('\n') : '';
    } else if (field.type === 'checkbox') {
      draft[field.key] = item ? item[field.key] !== false : Boolean(field.defaultValue);
    } else {
      draft[field.key] = item?.[field.key] ?? '';
    }
  }
  return draft;
}

function serializeDraft(config, draft) {
  const payload = {};
  for (const field of config.itemFields) {
    if (field.type === 'lines') {
      payload[field.key] = String(draft[field.key] || '')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);
    } else if (field.type === 'checkbox') {
      payload[field.key] = Boolean(draft[field.key]);
    } else {
      payload[field.key] = String(draft[field.key] ?? '').trim();
    }
  }
  return payload;
}

export default function SectionCrudEditor({
  sectionKey,
  sectionData,
  onSectionUpdated,
  notify
}) {
  const config = SECTION_CRUD_CONFIGS[sectionKey];
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({});
  const [headerDraft, setHeaderDraft] = useState(() => {
    const initial = {};
    for (const f of config?.headerFields || []) {
      initial[f.key] = sectionData?.[f.key] || '';
    }
    return initial;
  });

  if (!config) return null;

  const items = Array.isArray(sectionData?.items) ? sectionData.items : [];

  async function saveHeader(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/${sectionKey}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...(sectionData || {}),
          ...headerDraft,
          items
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `Failed to save ${config.label} heading`);
      onSectionUpdated(sectionKey, json.data);
      notify('success', `${config.label} heading updated.`);
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  function openNewModal() {
    setDraft(buildInitialDraft(config, null));
    setModalOpen(true);
  }

  function openEditModal(item) {
    setDraft(buildInitialDraft(config, item));
    setModalOpen(true);
  }

  async function saveItem(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = serializeDraft(config, draft);
      const isEdit = Boolean(draft.id);
      const endpoint = isEdit
        ? `/api/admin/content/${sectionKey}/items/${draft.id}`
        : `/api/admin/content/${sectionKey}/items`;
      const res = await api(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `Failed to save ${config.itemLabel}`);
      onSectionUpdated(sectionKey, json.section);
      setModalOpen(false);
      notify('success', isEdit ? `${config.itemLabel} updated.` : `${config.itemLabel} added.`);
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(itemId) {
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/${sectionKey}/items/${itemId}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `Failed to delete ${config.itemLabel}`);
      onSectionUpdated(sectionKey, json.section);
      notify('success', `${config.itemLabel} deleted.`);
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(item) {
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/${sectionKey}/items/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: item.isActive === false })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update status');
      onSectionUpdated(sectionKey, json.section);
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function moveItem(idx, direction) {
    const target = idx + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSaving(true);
    try {
      const res = await api(`/api/admin/content/${sectionKey}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...(sectionData || {}),
          ...headerDraft,
          items: next
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to reorder items');
      onSectionUpdated(sectionKey, json.data);
    } catch (error) {
      notify('error', error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{config.label} (Visual CRUD)</h2>
            <p className="mt-1 text-sm text-slate-500">{config.description}</p>
          </div>
          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Plus size={16} />
            <span>Add {config.itemLabel}</span>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">No {config.label.toLowerCase()} saved in database yet.</p>
            <p className="mt-1 text-xs text-slate-500">
              Click <strong>Add {config.itemLabel}</strong> to publish real items on your live website.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 hover:border-blue-300 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{config.getItemTitle(item)}</span>
                    <button
                      type="button"
                      onClick={() => toggleActive(item)}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                        item.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.isActive !== false ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                  {config.getItemSubtitle(item) && (
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{config.getItemSubtitle(item)}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0 || saving}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1 || saving}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1"
                  >
                    <Edit3 size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    disabled={saving}
                    className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer inline-flex items-center gap-1"
                  >
                    <Trash2 size={13} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section Heading Form */}
      <form onSubmit={saveHeader} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">{config.label} Section Headings</h3>
          <p className="mt-0.5 text-xs text-slate-500">Leave blank to use default section headings.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {config.headerFields.map(field => (
            <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                {field.label}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  rows={2}
                  value={headerDraft[field.key] || ''}
                  onChange={e => setHeaderDraft(prev => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                />
              ) : (
                <input
                  type="text"
                  value={headerDraft[field.key] || ''}
                  onChange={e => setHeaderDraft(prev => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                />
              )}
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
        >
          <Save size={15} />
          <span>{saving ? 'Saving...' : `Save ${config.label} Headings`}</span>
        </button>
      </form>

      {/* Modal: Create / Edit Item */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={saveItem}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {draft.id ? `Edit ${config.itemLabel}` : `Add ${config.itemLabel}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              {config.itemFields.map(field => {
                if (field.type === 'checkbox') {
                  return (
                    <label key={field.key} className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(draft[field.key])}
                        onChange={e => setDraft(prev => ({ ...prev, [field.key]: e.target.checked }))}
                      />
                      <span>{field.label}</span>
                    </label>
                  );
                }
                if (field.type === 'textarea' || field.type === 'lines') {
                  return (
                    <div key={field.key}>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                        {field.label}
                      </label>
                      <textarea
                        rows={field.type === 'lines' ? 4 : 3}
                        required={field.required}
                        value={draft[field.key] || ''}
                        onChange={e => setDraft(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                      />
                    </div>
                  );
                }
                return (
                  <div key={field.key}>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      required={field.required}
                      value={draft[field.key] || ''}
                      onChange={e => setDraft(prev => ({ ...prev, [field.key]: e.target.value }))}
                      placeholder={field.placeholder}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : `Save ${config.itemLabel}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
