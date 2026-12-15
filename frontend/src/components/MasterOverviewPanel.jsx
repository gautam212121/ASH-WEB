'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../lib/api';

function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function formatDateShort(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

function formatTimeAgo(iso) {
  if (!iso) return 'Never';
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export default function MasterOverviewPanel({
  onNavigateCategory,
  onNavigateTab
}) {
  const [range, setRange] = useState('30d');
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoveredDay, setHoveredDay] = useState(null);

  const loadMasterData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ range });
      if (filterCategoryId) params.set('categoryId', filterCategoryId);
      const res = await apiClient(`/api/master/overview?${params.toString()}`);
      setData(res.data || null);
    } catch (err) {
      setError(err.message || 'Unable to load Master overview');
    } finally {
      setLoading(false);
    }
  }, [range, filterCategoryId]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ range });
    if (filterCategoryId) params.set('categoryId', filterCategoryId);
    apiClient(`/api/master/overview?${params.toString()}`)
      .then(res => {
        if (active) {
          setData(res.data || null);
          setError('');
        }
      })
      .catch(err => {
        if (active) setError(err.message || 'Unable to load Master overview');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [range, filterCategoryId]);

  function exportCsv() {
    if (!data?.categoryStats) return;
    const header = ['Category', 'Total', 'New', 'Contacted', 'Qualified', 'Negotiation', 'Won', 'Lost', 'Conversion %', 'Pipeline Value', 'Won Revenue'];
    const rows = data.categoryStats.map(c => [
      `"${c.name}"`,
      c.total,
      c.new,
      c.contacted,
      c.qualified,
      c.negotiation,
      c.won,
      c.lost,
      `${c.conversionRate}%`,
      c.pipelineValue,
      c.wonRevenue
    ]);
    const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `master-overview-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-24 rounded-xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-800 space-y-3">
        <div className="text-sm font-bold">Failed to load Master Command Overview</div>
        <p className="text-xs">{error}</p>
        <button
          type="button"
          onClick={loadMasterData}
          className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
        >
          Retry
        </button>
      </div>
    );
  }

  const summary = data?.summary || {};
  const categoryStats = data?.categoryStats || [];
  const flowchart = data?.flowchart || {};
  const charts = data?.charts || {};
  const alerts = data?.alerts || [];
  const recentActivity = data?.recentActivity || [];
  const dailyTrend = charts.dailyTrend || [];
  const maxDailyTotal = Math.max(1, ...dailyTrend.map(d => d.total));
  const maxCategoryTotal = Math.max(1, ...categoryStats.map(c => c.total));

  return (
    <div className="space-y-6">
      {/* 1. Master Header & Controls */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-5 sm:p-6 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-[10px] font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Master Command Overview
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
              All-Category Business Overview, Flowcharts & Live Analytics
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl">
              Live snapshot across your created categories, Meta IDs, lead pipelines, and internal team execution.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterCategoryId}
              onChange={(e) => setFilterCategoryId(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-xs text-white font-semibold focus:outline-none"
            >
              <option value="" className="text-slate-900">All Categories</option>
              {categoryStats.filter(c => c.id !== 'uncategorized').map(cat => (
                <option key={cat.id} value={cat.id} className="text-slate-900">{cat.name}</option>
              ))}
            </select>

            <div className="inline-flex rounded-lg bg-white/10 p-0.5 border border-white/15">
              {[
                { key: '7d', label: '7D' },
                { key: '30d', label: '30D' },
                { key: '90d', label: '90D' },
                { key: 'all', label: 'All' }
              ].map(opt => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setRange(opt.key)}
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold transition ${
                    range === opt.key ? 'bg-emerald-500 text-slate-950 shadow-xs' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={loadMasterData}
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold transition"
            >
              {loading ? 'Refreshing...' : '↻ Refresh'}
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition"
            >
              Export CSV
            </button>
          </div>
        </div>
      </section>

      {/* 2. Top Live KPI Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Total Leads</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{summary.totalLeads || 0}</div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            +{summary.todayLeads || 0} today · +{summary.weekLeads || 0} 7d
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Categories</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{summary.activeCategories || 0}</div>
          <button
            type="button"
            onClick={() => onNavigateTab?.('lead_categories')}
            className="text-[11px] text-blue-600 hover:underline font-semibold mt-1"
          >
            + Add / Manage →
          </button>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Meta Connect</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {summary.metaActiveCount || 0}/{summary.metaTotalCount || 0}
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab?.('meta_connect')}
            className="text-[11px] text-indigo-600 hover:underline font-semibold mt-1"
          >
            Configure Meta IDs →
          </button>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Won Revenue</div>
          <div className="text-xl font-extrabold text-emerald-700 mt-1 truncate">{formatINR(summary.wonRevenue)}</div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            {summary.wonLeads || 0} won ({summary.conversionRate || 0}%)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Open Pipeline</div>
          <div className="text-xl font-extrabold text-slate-900 mt-1 truncate">{formatINR(summary.pipelineValue)}</div>
          <div className="text-[11px] text-amber-700 font-semibold mt-1">
            {summary.unassignedLeads || 0} unassigned
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Team & Ops</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {summary.activeEmployees || 0} <span className="text-xs font-semibold text-slate-400">staff</span>
          </div>
          <div className="text-[11px] text-slate-600 font-medium mt-1">
            {summary.totalCalls || 0} calls · {summary.pendingTasks || 0} tasks
          </div>
        </div>
      </section>

      {/* 3. Alerts Bar (if any) */}
      {alerts.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {alerts.map((al, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                al.type === 'danger'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : al.type === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-blue-50 border-blue-200 text-blue-900'
              }`}
            >
              <span className="text-sm leading-none mt-0.5">
                {al.type === 'danger' ? '🚨' : al.type === 'warning' ? '⚠️' : 'ℹ️'}
              </span>
              <div>
                <div className="font-bold">{al.title}</div>
                <div className="text-[11px] opacity-85 mt-0.5">{al.detail}</div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 4. All-Category Live Updates Board */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Live Category Updates ({categoryStats.length})</h3>
            <p className="text-xs text-slate-500">Click any category card to inspect and work on its leads</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab?.('lead_categories')}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
          >
            + Add More Category
          </button>
        </div>

        {categoryStats.length === 0 ? (
          <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-8 text-center space-y-2.5">
            <div className="text-sm font-bold text-slate-900">No categories created yet</div>
            <p className="text-xs text-slate-500">Create your first lead category to see live counts, conversion rates, and stage breakdowns here.</p>
            <button
              type="button"
              onClick={() => onNavigateTab?.('lead_categories')}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              + Create First Category
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {categoryStats.map(cat => {
            const subEntries = Object.entries(cat.subTypeCounts || {});
            const fieldEntries = Object.entries(cat.fieldValueCounts || cat.tutorClassCounts || {});
            return (
              <div
                key={cat.id}
                onClick={() => cat.id !== 'uncategorized' && onNavigateCategory?.(cat.id)}
                className={`rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4 transition ${
                  cat.id !== 'uncategorized' ? 'cursor-pointer hover:border-slate-400 hover:shadow-sm' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-8 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color || '#059669' }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 truncate">{cat.name}</div>
                      <div className="text-[11px] text-slate-500">
                        Conversion: <strong className="text-emerald-700">{cat.conversionRate}%</strong> · Won: <strong>{formatINR(cat.wonRevenue)}</strong>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-extrabold text-slate-900">{cat.total}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Leads</div>
                  </div>
                </div>

                {/* Stage Breakdown Pills */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center">
                  {[
                    { label: 'New', val: cat.new, cls: 'bg-sky-50 text-sky-700' },
                    { label: 'Called', val: cat.contacted, cls: 'bg-indigo-50 text-indigo-700' },
                    { label: 'Qual.', val: cat.qualified, cls: 'bg-purple-50 text-purple-700' },
                    { label: 'Nego.', val: cat.negotiation, cls: 'bg-amber-50 text-amber-700' },
                    { label: 'Won', val: cat.won, cls: 'bg-emerald-50 text-emerald-700' },
                    { label: 'Lost', val: cat.lost, cls: 'bg-rose-50 text-rose-700' }
                  ].map(st => (
                    <div key={st.label} className={`rounded-lg py-1.5 px-1 ${st.cls}`}>
                      <div className="text-xs font-extrabold">{st.val}</div>
                      <div className="text-[9px] font-bold uppercase">{st.label}</div>
                    </div>
                  ))}
                </div>

                {/* Source Split */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-2 border-t border-slate-100 text-slate-600">
                  <span>Meta: <strong className="text-slate-900">{cat.metaLeads}</strong></span>
                  <span>Website: <strong className="text-slate-900">{cat.websiteLeads}</strong></span>
                  <span>Manual: <strong className="text-slate-900">{cat.manualLeads}</strong></span>
                  {cat.unassignedCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                      {cat.unassignedCount} unassigned
                    </span>
                  )}
                </div>

                {/* SubType & Dynamic Field Breakdown */}
                {(subEntries.length > 0 || fieldEntries.length > 0) && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    {subEntries.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {subEntries.map(([key, count]) => {
                          const labelObj = (cat.subTypes || []).find(s => s.key === key);
                          return (
                            <span
                              key={key}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                            >
                              {labelObj?.label || key}: <strong>{count}</strong>
                            </span>
                          );
                        })}
                      </div>
                    )}
                    {fieldEntries.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {fieldEntries.map(([val, count]) => (
                          <span
                            key={val}
                            className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold"
                          >
                            {val}: {count}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        )}
      </section>

      {/* 5. Interactive Lead Flow Diagram / Flowchart */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">End-to-End Lead Routing & Conversion Flowchart</h3>
            <p className="text-xs text-slate-500">Live volume flow from Meta IDs & Website Forms through Category Routing, Team Assignment, and Final Conversion</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
            Live DB Flow
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="min-w-[760px] grid grid-cols-11 gap-2 items-center">
            {/* Column 1: Lead Sources */}
            <div className="col-span-3 space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 text-center">1. Lead Sources</div>
              {(flowchart.sources?.metaSlots || []).map(slot => (
                <div key={slot.id} className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-indigo-950 truncate">{slot.name}</div>
                    <div className="text-[10px] text-indigo-700 truncate">→ {slot.categoryName}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-white text-indigo-900 font-extrabold text-xs shadow-2xs">
                    {slot.leadsCount}
                  </span>
                </div>
              ))}
              <div className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-950">Website & Landing Forms</span>
                <span className="px-2 py-0.5 rounded-md bg-white text-emerald-900 font-extrabold text-xs">
                  {flowchart.sources?.websiteTotal || 0}
                </span>
              </div>
              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-800">Direct / Manual Entry</span>
                <span className="px-2 py-0.5 rounded-md bg-white text-slate-900 font-extrabold text-xs">
                  {flowchart.sources?.manualTotal || 0}
                </span>
              </div>
            </div>

            {/* Arrow 1 */}
            <div className="col-span-1 flex flex-col items-center justify-center text-slate-400">
              <div className="h-0.5 w-full bg-slate-300 relative">
                <span className="absolute -right-1 -top-2.5 text-slate-500 text-sm font-bold">→</span>
              </div>
              <span className="text-[9px] font-bold uppercase mt-1 text-slate-400">Route</span>
            </div>

            {/* Column 2: Category Router */}
            <div className="col-span-3 space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 text-center">2. Category Buckets</div>
              {(flowchart.categories || []).length === 0 ? (
                <div className="p-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-[11px] text-slate-400 text-center">
                  No categories created yet
                </div>
              ) : (flowchart.categories || []).map(cat => (
                <div
                  key={cat.id}
                  className="p-3 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1"
                  style={{ borderLeftWidth: '4px', borderLeftColor: cat.color || '#059669' }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">{cat.name}</span>
                    <span className="text-xs font-extrabold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">{cat.total}</span>
                  </div>
                  {Object.keys(cat.subTypeCounts || {}).length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(cat.subTypeCounts).map(([k, v]) => (
                        <span key={k} className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-200">
                          {k}: {v}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Arrow 2 */}
            <div className="col-span-1 flex flex-col items-center justify-center text-slate-400">
              <div className="h-0.5 w-full bg-slate-300 relative">
                <span className="absolute -right-1 -top-2.5 text-slate-500 text-sm font-bold">→</span>
              </div>
              <span className="text-[9px] font-bold uppercase mt-1 text-slate-400">Assign</span>
            </div>

            {/* Column 3: Team & Pipeline Stages */}
            <div className="col-span-3 space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 text-center">3. Team & Outcome</div>
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-600">Assigned to Team ({flowchart.assignment?.activeTeam || 0})</span>
                  <strong className="text-slate-900">{flowchart.assignment?.assigned || 0}</strong>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-amber-700">Waiting Assignment</span>
                  <strong className="text-amber-800">{flowchart.assignment?.unassigned || 0}</strong>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <div className="p-2 rounded-lg bg-sky-50 border border-sky-200 text-center">
                  <div className="text-sm font-extrabold text-sky-900">{flowchart.stages?.new || 0}</div>
                  <div className="text-[9px] font-bold uppercase text-sky-700">New</div>
                </div>
                <div className="p-2 rounded-lg bg-indigo-50 border border-indigo-200 text-center">
                  <div className="text-sm font-extrabold text-indigo-900">{flowchart.stages?.contacted || 0}</div>
                  <div className="text-[9px] font-bold uppercase text-indigo-700">Contacted</div>
                </div>
                <div className="p-2 rounded-lg bg-purple-50 border border-purple-200 text-center">
                  <div className="text-sm font-extrabold text-purple-900">{(flowchart.stages?.qualified || 0) + (flowchart.stages?.negotiation || 0)}</div>
                  <div className="text-[9px] font-bold uppercase text-purple-700">Qualified / Nego</div>
                </div>
                <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-300 text-center">
                  <div className="text-sm font-extrabold text-emerald-800">{flowchart.stages?.won || 0}</div>
                  <div className="text-[9px] font-bold uppercase text-emerald-700">Won</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Analysis Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Daily Lead Trend Chart */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Lead Capture Trend (Daily)</h3>
              <p className="text-xs text-slate-500">Stacked by active category over the selected window</p>
            </div>
            {hoveredDay && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold">
                {formatDateShort(hoveredDay.date)}: {hoveredDay.total} lead(s) ({hoveredDay.won} won)
              </span>
            )}
          </div>

          <div className="h-48 flex items-end gap-1.5 pt-4 border-b border-slate-200">
            {dailyTrend.map(day => {
              const totalPct = Math.round((day.total / maxDailyTotal) * 100);
              return (
                <div
                  key={day.date}
                  onMouseEnter={() => setHoveredDay(day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                >
                  <div className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 mb-1">
                    {day.total}
                  </div>
                  <div
                    className="w-full max-w-[28px] rounded-t-md bg-slate-100 overflow-hidden flex flex-col-reverse transition-all group-hover:ring-2 group-hover:ring-slate-900"
                    style={{ height: `${Math.max(day.total > 0 ? 10 : 4, totalPct)}%` }}
                  >
                    {day.total === 0 ? (
                      <div className="w-full h-1 bg-slate-200" />
                    ) : (
                      categoryStats
                        .filter(c => c.slug !== 'uncategorized')
                        .map(cat => {
                          const catCount = day.byCategory?.[cat.slug] || 0;
                          if (!catCount) return null;
                          const segPct = (catCount / day.total) * 100;
                          return (
                            <div
                              key={cat.id}
                              style={{ height: `${segPct}%`, backgroundColor: cat.color || '#059669' }}
                              title={`${cat.name}: ${catCount}`}
                            />
                          );
                        })
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
            <span>{dailyTrend[0] ? formatDateShort(dailyTrend[0].date) : ''}</span>
            <div className="flex flex-wrap gap-3">
              {categoryStats.filter(c => c.id !== 'uncategorized').map(cat => (
                <span key={cat.id} className="inline-flex items-center gap-1 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: cat.color || '#059669' }} />
                  {cat.name}
                </span>
              ))}
            </div>
            <span>{dailyTrend[dailyTrend.length - 1] ? formatDateShort(dailyTrend[dailyTrend.length - 1].date) : ''}</span>
          </div>
        </div>

        {/* Conversion Funnel Chart */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Conversion Funnel Analysis</h3>
            <p className="text-xs text-slate-500">Stage progression & retention from capture to closed deal</p>
          </div>

          <div className="space-y-3">
            {(charts.funnel || []).map((stage, idx) => {
              const colors = ['bg-slate-900', 'bg-blue-600', 'bg-indigo-600', 'bg-amber-500', 'bg-emerald-600'];
              return (
                <div key={stage.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{stage.stage}</span>
                    <span className="font-semibold text-slate-600">
                      <strong className="text-slate-900">{stage.count}</strong> ({stage.pct}%)
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${colors[idx % colors.length]}`}
                      style={{ width: `${Math.max(stage.count > 0 ? 4 : 0, stage.pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Volume & Revenue Analysis */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Category Volume & Won Revenue</h3>
            <p className="text-xs text-slate-500">Comparing lead intake and conversion across verticals</p>
          </div>
          <div className="space-y-3">
            {categoryStats.map(cat => {
              const barPct = Math.round((cat.total / maxCategoryTotal) * 100);
              return (
                <div key={cat.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{cat.name}</span>
                    <span className="text-slate-600">
                      <strong>{cat.total}</strong> leads · <strong className="text-emerald-700">{formatINR(cat.wonRevenue)}</strong>
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(cat.total > 0 ? 4 : 0, barPct)}%`,
                        backgroundColor: cat.color || '#059669'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Meta ID Performance */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Meta IDs Performance ({(charts.metaPerformance || []).length})</h3>
              <p className="text-xs text-slate-500">Leads captured & won per connected Meta ID</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab?.('meta_connect')}
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              Manage Meta →
            </button>
          </div>

          <div className="space-y-2.5">
            {(charts.metaPerformance || []).length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
                No Meta IDs configured yet.
              </div>
            ) : (charts.metaPerformance || []).map(mp => (
              <div key={mp.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${mp.status === 'connected' ? 'bg-emerald-500' : mp.status === 'error' ? 'bg-rose-500' : 'bg-amber-400'}`} />
                    <span className="text-xs font-bold text-slate-900 truncate">{mp.name}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Category: <strong>{mp.categoryName}</strong> · Last Sync: {formatTimeAgo(mp.lastSyncedAt)}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 text-xs">
                  <div className="text-right">
                    <div className="font-extrabold text-slate-900">{mp.rangeLeads}</div>
                    <div className="text-[10px] text-slate-400">Range</div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-emerald-700">{mp.wonCount}</div>
                    <div className="text-[10px] text-slate-400">Won</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Team Leaderboard & Live Activity Feed */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Team Execution Leaderboard</h3>
              <p className="text-xs text-slate-500">Assigned leads, calls logged, tasks completed, and revenue won per employee</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab?.('team')}
              className="text-xs font-bold text-slate-700 hover:underline"
            >
              Manage Team →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[540px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                  <th className="pb-2.5">Employee</th>
                  <th className="pb-2.5">Role / Dept</th>
                  <th className="pb-2.5 text-center">Leads</th>
                  <th className="pb-2.5 text-center">Calls</th>
                  <th className="pb-2.5 text-center">Tasks</th>
                  <th className="pb-2.5 text-center">Won</th>
                  <th className="pb-2.5 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(charts.teamPerformance || []).map(emp => (
                  <tr key={emp.memberId} className="hover:bg-slate-50">
                    <td className="py-2.5 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${emp.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                        <span>{emp.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-slate-600">{emp.role} · {emp.department}</td>
                    <td className="py-2.5 text-center font-bold text-slate-900">{emp.assignedLeads}</td>
                    <td className="py-2.5 text-center text-slate-700">{emp.callsCount}</td>
                    <td className="py-2.5 text-center text-slate-700">{emp.completedTasks}/{emp.completedTasks + emp.pendingTasks}</td>
                    <td className="py-2.5 text-center font-bold text-emerald-700">{emp.wonLeads}</td>
                    <td className="py-2.5 text-right font-bold text-slate-900">{formatINR(emp.revenueWon)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Company Activity</h3>
            <p className="text-xs text-slate-500">Real-time updates across all modules</p>
          </div>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {recentActivity.length === 0 ? (
              <div className="text-xs text-slate-400 py-6 text-center">No recent activity logged yet.</div>
            ) : (
              recentActivity.map(act => (
                <div key={act.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-xs font-semibold text-slate-800">{act.message}</div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>By {act.actorName}</span>
                    <span>{formatTimeAgo(act.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
