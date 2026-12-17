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
      className="relative mt-[72px] min-h-[78vh] flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0e4a7b] via-[#1b5ea3] to-[#0b2545] text-white"
    >
      {/* Uploaded CMS Background Image */}
      {backdropUrl && (
        <img
          src={backdropUrl}
          alt={currentSlide?.title || titleHighlight || 'ASHWeb IT Services'}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45 transition-opacity duration-700"
        />
      )}

      {/* Blue Tint + Crisp Engineering Grid Overlay (matching reference Hero) */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a2f52]/90 via-[#12487d]/70 to-[#0d3b66]/45" />
      <div className="hero-tech-grid pointer-events-none absolute inset-0 opacity-50" />

      {/* Main Hero Content */}
      <div className="container-custom relative z-10 flex-1 flex items-center py-16 sm:py-20 lg:py-24">
        <div className="w-full grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 max-w-3xl">
            {tag && (
              <div className="hero-reveal inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur-xs mb-6">
                <span>{tag}</span>
              </div>
            )}

            <h1 className="hero-reveal hero-reveal-delay-1 font-display text-3xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[1.08] tracking-tight text-white drop-shadow-sm">
              <span className="block">{titleLine1}</span>
              <span className="block text-sky-200">{titleHighlight}</span>
              <span className="block text-white">{titleLine2}</span>
            </h1>

            <p className="hero-reveal hero-reveal-delay-2 mt-6 max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-blue-50/95">
              {subtitle}
            </p>

            {/* Clean Action Row */}
            <div className="hero-reveal hero-reveal-delay-3 mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#contact"
                className="inline-flex items-center justify-center rounded-full bg-white text-blue-900 hover:bg-blue-50 px-7 py-3.5 text-sm font-bold shadow-lg transition-all group"
              >
                <span>{primaryCta}</span>
                <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
              </a>

              <a
                href="#services"
                className="inline-flex items-center justify-center rounded-full border border-white/50 bg-white/10 hover:bg-white/20 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-all"
              >
                <span>{secondaryCta}</span>
              </a>

              <a
                href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-emerald-300/60 bg-emerald-500/20 hover:bg-emerald-500/35 px-6 py-3.5 text-sm font-semibold text-emerald-100 backdrop-blur-xs transition-all"
              >
                <span>{whatsappCta}</span>
              </a>
            </div>
          </div>

          {/* Minimal Dynamic Slide Info Card when CMS slides exist */}
          {currentSlide && (
            <div className="lg:col-span-4 lg:justify-self-end w-full max-w-sm">
              <div className="rounded-2xl border border-white/20 bg-slate-950/65 p-5 backdrop-blur-md shadow-2xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    {currentSlide.badge || 'Featured Project'}
                  </span>
                  {currentSlide.projectType && (
                    <span className="text-[10px] font-medium text-slate-300">
                      {currentSlide.projectType}
                    </span>
                  )}
                </div>

                <div className="mt-1.5 text-base font-bold text-white">
                  {currentSlide.title}
                </div>
                {currentSlide.description && (
                  <p className="mt-1.5 text-xs text-slate-200 line-clamp-2 leading-relaxed">
                    {currentSlide.description}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/15">
                  {currentSlide.demoUrl ? (
                    <a
                      href={currentSlide.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-sky-300 hover:text-white transition-colors"
                    >
                      {currentSlide.ctaLabel || 'View Demo'} →
                    </a>
                  ) : (
                    <a
                      href="#contact"
                      className="text-xs font-semibold text-sky-300 hover:text-white transition-colors"
                    >
                      {currentSlide.ctaLabel || 'Request Similar Solution'} →
                    </a>
                  )}

                  {activeSlides.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSlideIdx((safeIdx - 1 + activeSlides.length) % activeSlides.length)}
                        className="w-7 h-7 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
                        aria-label="Previous slide"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlideIdx((safeIdx + 1) % activeSlides.length)}
                        className="w-7 h-7 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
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

      {/* Bottom Bar */}
      <div className="relative z-10 border-t border-white/15 bg-slate-950/35 backdrop-blur-xs">
        <div className="container-custom py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            {fallback.bottomHighlights.map((item) => (
              <div key={item.value} className="flex items-baseline gap-2">
                <span className="text-sm sm:text-base font-display font-extrabold text-sky-200">
                  {item.value}
                </span>
                <span className="text-xs text-blue-100/80">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          <a
            href="#services"
            className="text-xs font-semibold uppercase tracking-widest text-blue-100/90 hover:text-white transition-colors"
          >
            {lang === 'hi' ? 'नीचे स्क्रॉल करें ↓' : 'Explore Services ↓'}
          </a>
        </div>
      </div>
    </section>
  );
}
