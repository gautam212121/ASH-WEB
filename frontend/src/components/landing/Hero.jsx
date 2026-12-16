'use client';

import { useState } from 'react';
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
  const valuePill = heroCms.valuePill || fallback.valuePill;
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

  return (
    <section id="home" className="relative overflow-hidden bg-white pt-32 sm:pt-36 lg:pt-40">
      <div className="hero-grid-pattern pointer-events-none absolute inset-0 opacity-60" />
      <div className="hero-glow-blue pointer-events-none absolute -left-40 -top-48 h-[34rem] w-[34rem] opacity-70" />
      <div className="hero-glow-cyan pointer-events-none absolute -right-52 top-24 h-[36rem] w-[36rem] opacity-60" />

      <div className="container-custom relative">
        <div className="grid items-center gap-12 pb-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:pb-20">
          <div className="max-w-2xl">
            <div className="hero-reveal inline-flex items-center rounded-full border border-blue-200 bg-blue-50/90 px-3.5 py-1.5 text-xs font-bold text-blue-800 shadow-xs">
              <span>{tag}</span>
            </div>

            <h1 className="hero-reveal hero-reveal-delay-1 mt-6 max-w-xl text-[2.4rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-slate-950 sm:text-5xl lg:text-[3.5rem]">
              {titleLine1}
              <br />
              <span className="hero-gradient-text">{titleHighlight}</span>
              <br />
              {titleLine2}
            </h1>

            {valuePill && (
              <p className="hero-reveal hero-reveal-delay-2 mt-6 max-w-xl text-base font-semibold leading-snug tracking-tight text-slate-800 sm:text-lg">
                {valuePill}
              </p>
            )}
            <p className="hero-reveal hero-reveal-delay-2 mt-3.5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              {subtitle}
            </p>

            <div className="hero-reveal hero-reveal-delay-3 mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#contact" className="btn btn-primary btn-lg group rounded-xl shadow-lg shadow-blue-700/20">
                {primaryCta}
                <ArrowRight size={17} className="ml-1.5 transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#portfolio" className="btn btn-secondary btn-lg rounded-xl">
                {secondaryCta}
              </a>
              <a
                href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg rounded-xl shadow-md shadow-emerald-500/15"
              >
                {whatsappCta}
              </a>
            </div>
          </div>

          {/* Right Column: Real Uploaded Hero Slides / Image from Admin CMS */}
          <div className="hero-dashboard relative mx-auto w-full max-w-[600px]">
            <div className="hero-dashboard-glow" />
            {!siteContent._loaded ? (
              <div className="relative h-[360px] rounded-2xl border border-slate-200 bg-slate-50 animate-pulse" />
            ) : currentSlide ? (
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_70px_rgba(30,64,175,0.12)]">
                <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                  {currentSlide.imageUrl ? (
                    <img
                      src={resolveMediaUrl(currentSlide.imageUrl)}
                      alt={currentSlide.title || 'Project preview'}
                      className="h-full w-full object-cover object-top bg-slate-50"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">
                      {currentSlide.title || 'Project Preview'}
                    </div>
                  )}

                  {currentSlide.badge && (
                    <span className="absolute top-3 right-3 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                      {currentSlide.badge}
                    </span>
                  )}

                  {activeSlides.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSlideIdx((safeIdx - 1 + activeSlides.length) % activeSlides.length)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-slate-800 shadow-md flex items-center justify-center hover:bg-white cursor-pointer"
                        aria-label="Previous slide"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlideIdx((safeIdx + 1) % activeSlides.length)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-slate-800 shadow-md flex items-center justify-center hover:bg-white cursor-pointer"
                        aria-label="Next slide"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-display font-bold text-slate-900">
                      {currentSlide.title}
                    </h3>
                    {currentSlide.projectType && (
                      <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                        {currentSlide.projectType}
                      </span>
                    )}
                  </div>

                  {currentSlide.description && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {currentSlide.description}
                    </p>
                  )}

                  {Array.isArray(currentSlide.techTags) && currentSlide.techTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {currentSlide.techTags.map((tagItem, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {tagItem}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                    {currentSlide.demoUrl ? (
                      <a
                        href={currentSlide.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs sm:text-sm font-bold text-blue-700 hover:text-blue-800"
                      >
                        {currentSlide.ctaLabel || 'Open Demo'} →
                      </a>
                    ) : (
                      <a
                        href="#contact"
                        className="text-xs sm:text-sm font-bold text-blue-700 hover:text-blue-800"
                      >
                        {currentSlide.ctaLabel || 'Request Similar Solution'} →
                      </a>
                    )}

                    {activeSlides.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        {activeSlides.map((s, idx) => (
                          <button
                            key={s.id || idx}
                            type="button"
                            onClick={() => setSlideIdx(idx)}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              idx === safeIdx ? 'w-5 bg-blue-600' : 'w-2 bg-slate-300'
                            }`}
                            aria-label={`Go to slide ${idx + 1}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : hasUploadedHeroImage ? (
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl">
                <img
                  src={resolveMediaUrl(heroCms.imageUrl)}
                  alt={titleHighlight || 'ASHWeb IT Services'}
                  className="w-full h-auto object-cover"
                />
              </div>
            ) : (
              <div className="relative rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 p-10 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  {lang === 'hi'
                    ? 'अभी कोई Hero स्लाइड अपलोड नहीं की गई है।'
                    : 'No Hero showcase slides uploaded yet.'}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  {lang === 'hi'
                    ? 'एडमिन पैनल → Website Content → Hero से रियल इमेज व डेमो जोड़ें।'
                    : 'Upload real project images and slides from Admin → Website Content → Hero.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
