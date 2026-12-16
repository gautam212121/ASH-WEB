'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useSiteContent, useSiteHeaderConfig } from '@/context/SiteContentContext';
import { resolveMediaUrl } from '@/lib/api';
import { buildWhatsAppUrl } from '@/lib/data';

export default function Hero() {
  const { lang, t } = useLanguage();
  const siteContent = useSiteContent();
  const siteHeader = useSiteHeaderConfig();
  const [slideIdx, setSlideIdx] = useState(0);

  const heroCms = siteContent?.hero || {};
  const fallback = t.hero;

  const tag = heroCms.tag || fallback.tag;
  const titleLine1 = heroCms.titleLine1 || fallback.titleLine1;
  const titleHighlight = heroCms.titleHighlight || fallback.titleHighlight;
  const titleLine2 = heroCms.titleLine2 || fallback.titleLine2;
  const subtitle = heroCms.subtitle || fallback.subtitle;
  const primaryCta = heroCms.primaryCta || fallback.primaryCta;
  const secondaryCta = heroCms.secondaryCta || fallback.secondaryCta;
  const whatsappCta = heroCms.whatsappCta || fallback.whatsappCta;

  const activeSlides = (Array.isArray(heroCms.slides) ? heroCms.slides : []).filter(
    s => s && s.isActive !== false
  );
  const safeIdx = activeSlides.length > 0 ? slideIdx % activeSlides.length : 0;
  const currentSlide = activeSlides[safeIdx] || null;
  const hasUploadedHeroImage =
    heroCms.imageUrl && heroCms.imageUrl !== '/hero-devices.png';
  const backdropUrl = currentSlide?.imageUrl
    ? resolveMediaUrl(currentSlide.imageUrl)
    : hasUploadedHeroImage
      ? resolveMediaUrl(heroCms.imageUrl)
      : '';

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx(prev => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  return (
    <section
      id="home"
      className="relative min-h-[90vh] flex flex-col justify-between overflow-hidden bg-[#07070c] text-white pt-32 sm:pt-36 pb-8"
    >
      {/* Full-Bleed Background Media or Dark Ambient Backdrop */}
      {backdropUrl ? (
        <img
          src={backdropUrl}
          alt={currentSlide?.title || titleHighlight || 'ASHWeb IT Services'}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55 transition-opacity duration-700"
        />
      ) : (
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 75% 35%, rgba(124, 58, 237, 0.35), transparent 55%), linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 48px 48px, 48px 48px'
          }}
        />
      )}

      {/* Left-to-Right & Top/Bottom Dark Scrims for High Text Contrast */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07070c] via-[#07070c]/88 to-[#07070c]/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070c] via-transparent to-[#07070c]/75" />

      {/* Main Content */}
      <div className="container-custom relative z-10 flex-1 flex items-center py-8 sm:py-12">
        <div className="w-full grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 max-w-2xl">
            {tag && (
              <div className="inline-flex items-center rounded-full border border-violet-500/35 bg-violet-500/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-violet-200 mb-5">
                <span>{tag}</span>
              </div>
            )}

            <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl lg:text-[4rem]">
              <span className="block">{titleLine1}</span>
              <span className="block bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                {titleHighlight}
              </span>
              <span className="block text-slate-100">{titleLine2}</span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              {subtitle}
            </p>

            {/* Pill CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#contact"
                className="inline-flex items-center justify-center rounded-full bg-violet-700 hover:bg-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/40 transition-all group"
              >
                <span>{primaryCta}</span>
                <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
              </a>

              <a
                href="#services"
                className="inline-flex items-center justify-center rounded-full border border-white/35 bg-white/5 hover:bg-white/15 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-all"
              >
                <span>{secondaryCta}</span>
              </a>

              <a
                href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-6 py-3.5 text-sm font-semibold text-emerald-200 transition-all"
              >
                <span>{whatsappCta}</span>
              </a>
            </div>
          </div>

          {/* Minimal Slide Caption & Controls (Only when CMS slides exist) */}
          {currentSlide && (
            <div className="lg:col-span-4 lg:justify-self-end w-full max-w-sm">
              <div className="rounded-2xl border border-white/15 bg-black/55 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                    {currentSlide.badge || 'Featured Showcase'}
                  </span>
                  {currentSlide.projectType && (
                    <span className="text-[10px] font-medium text-slate-300">
                      {currentSlide.projectType}
                    </span>
                  )}
                </div>

                <div className="mt-1.5 text-sm font-bold text-white">
                  {currentSlide.title}
                </div>
                {currentSlide.description && (
                  <p className="mt-1 text-xs text-slate-300 line-clamp-2">
                    {currentSlide.description}
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-white/10">
                  {currentSlide.demoUrl ? (
                    <a
                      href={currentSlide.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-violet-300 hover:text-white transition-colors"
                    >
                      {currentSlide.ctaLabel || 'View Demo'} →
                    </a>
                  ) : (
                    <a
                      href="#contact"
                      className="text-xs font-semibold text-violet-300 hover:text-white transition-colors"
                    >
                      {currentSlide.ctaLabel || 'Request Solution'} →
                    </a>
                  )}

                  {activeSlides.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSlideIdx((safeIdx - 1 + activeSlides.length) % activeSlides.length)}
                        className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
                        aria-label="Previous slide"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlideIdx((safeIdx + 1) % activeSlides.length)}
                        className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
                        aria-label="Next slide"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Highlights & Scroll Indicator */}
      <div className="container-custom relative z-10 pt-6 border-t border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="grid grid-cols-3 gap-6 sm:gap-10">
            {fallback.bottomHighlights.map((item) => (
              <div key={item.value}>
                <div className="text-lg sm:text-2xl font-display font-extrabold text-violet-400 tracking-tight">
                  {item.value}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-slate-400">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <a
            href="#services"
            className="hidden md:inline-flex flex-col items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 hover:text-white transition-colors"
          >
            <span className="w-5 h-8 rounded-full border border-slate-400/60 flex items-start justify-center p-1">
              <span className="w-1 h-1.5 rounded-full bg-slate-300" />
            </span>
            <span>Scroll to explore</span>
          </a>
        </div>
      </div>
    </section>
  );
}
