'use client';
import { useEffect, useState, useRef } from "react"
import { Star, ShieldCheck } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"

// Smooth 60fps Count-Up Component from 1 to Target
function AnimatedCounter({ end, decimals = 0, prefix = "", suffix = "", duration = 2000, trigger }) {
  const [val, setVal] = useState(1)

  useEffect(() => {
    if (!trigger) return
    let startTimestamp = null
    let animationFrameId
    const startVal = 1
    const endVal = end

    // Exponential ease-out for energetic start and silky smooth landing
    const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp
      const elapsed = timestamp - startTimestamp
      const progress = Math.min(elapsed / duration, 1)
      const current = startVal + (endVal - startVal) * easeOutExpo(progress)

      setVal(current)

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step)
      } else {
        setVal(endVal)
      }
    }

    animationFrameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(animationFrameId)
  }, [trigger, end, duration])

  if (decimals > 0) {
    return <span>{prefix}{val.toFixed(decimals)}{suffix}</span>
  }

  // Format with commas (e.g. ₹4,999)
  const formattedInt = Math.floor(val).toLocaleString("en-IN")
  return <span>{prefix}{formattedInt}{suffix}</span>
}

export default function TrustStrip() {
  const { t } = useLanguage()
  const trust = t.trustStrip
  const sectionRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.25 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <section ref={sectionRef} className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 py-10 shadow-inner">
      <div className="container-custom">
        {/* Core Animated Metric Anchors */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-white pb-8 border-b border-blue-700/60">
          {/* 1. 120+ Websites */}
          <div className="text-center">
            <div className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold tracking-tight flex items-center justify-center">
              <AnimatedCounter
                end={120}
                decimals={0}
                suffix="+"
                duration={1800}
                trigger={isVisible}
              />
            </div>
            <div className="text-xs md:text-sm text-blue-100 mt-1 font-medium">
              {trust.metrics[0]?.label || "Websites Delivered Across India"}
            </div>
          </div>

          {/* 2. 4.9★ Google Reviews */}
          <div className="text-center">
            <div className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold tracking-tight flex items-center justify-center gap-1">
              <AnimatedCounter
                end={4.9}
                decimals={1}
                duration={1600}
                trigger={isVisible}
              />
              <Star size={22} className="text-amber-300 fill-amber-300 shrink-0 mb-0.5" />
            </div>
            <div className="text-xs md:text-sm text-blue-100 mt-1 font-medium">
              {trust.metrics[1]?.label || "Average Google Reviews Rating"}
            </div>
          </div>

          {/* 3. 3–5 Days */}
          <div className="text-center">
            <div className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold tracking-tight flex items-center justify-center">
              <AnimatedCounter
                end={3}
                decimals={0}
                suffix="–5 Days"
                duration={1400}
                trigger={isVisible}
              />
            </div>
            <div className="text-xs md:text-sm text-blue-100 mt-1 font-medium">
              {trust.metrics[2]?.label || "Guaranteed Turnaround Target"}
            </div>
          </div>

          {/* 4. ₹4,999 Starting Package */}
          <div className="text-center">
            <div className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold tracking-tight flex items-center justify-center">
              <AnimatedCounter
                end={4999}
                decimals={0}
                prefix="₹"
                duration={2000}
                trigger={isVisible}
              />
            </div>
            <div className="text-xs md:text-sm text-blue-100 mt-1 font-medium">
              {trust.metrics[3]?.label || "Transparent Starting Package"}
            </div>
          </div>
        </div>

        {/* Client Logos & Recognized Brands */}
        <div className="pt-7 text-center">
          <p className="text-xs font-semibold text-blue-200 uppercase tracking-widest mb-4 flex items-center justify-center gap-1.5">
            <ShieldCheck size={15} className="text-emerald-400" />
            <span>{trust.logosTitle}</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {trust.logos.map((c, i) => (
              <div
                key={i}
                className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-3 py-2 text-center hover:bg-white/15 transition-all"
              >
                <div className="text-xs font-bold text-white truncate">{c.name}</div>
                <div className="text-[10px] text-blue-200 truncate">{c.city} • {c.type}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
