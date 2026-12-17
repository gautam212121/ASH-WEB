'use client';

/**
 * Shared light frosted page header banner with subtle background imagery.
 */
export default function PageBanner({
  image,
  imagePosition = "object-center",
  tag,
  title,
  titleHighlight,
  subtitle,
  children,
}) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-slate-900 py-12 sm:py-16 mb-10">
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${imagePosition}`}
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-900/50 via-slate-900/45 to-slate-900/55" />

      <div className="container-custom relative z-10 text-center max-w-4xl mx-auto">
        {tag && (
          <div className="inline-flex items-center rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs mb-4">
            <span>{tag}</span>
          </div>
        )}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white tracking-tight leading-tight drop-shadow-xs">
          {title}{" "}
          {titleHighlight && (
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-200 to-blue-200">
              {titleHighlight}
            </span>
          )}
        </h1>
        {subtitle && (
          <p className="mt-4 text-sm sm:text-base md:text-lg text-slate-100 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
