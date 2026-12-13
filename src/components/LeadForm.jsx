import { useState } from "react"
import { Send, MessageCircle, CheckCircle, ArrowRight, ShieldCheck, Zap } from "lucide-react"
import { useLanguage } from "../LanguageContext"
import { requirements, buildWhatsAppUrl } from "../data"

export default function LeadForm() {
  const { lang, t } = useLanguage()
  const lf = t.leadForm

  // Only the 4 essential fields for maximum conversion
  const [form, setForm] = useState({
    name: "",
    phone: "",
    business: "",
    requirement: "",
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const update = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }))
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = lang === "hi" 
        ? "कृपया अपना नाम लिखें (कम से कम 2 अक्षर)" 
        : "Please enter your name (at least 2 characters)"
    }
    const phoneClean = form.phone.replace(/[\s-]/g, "")
    if (!/^[6-9]\d{9}$/.test(phoneClean)) {
      errs.phone = lang === "hi"
        ? "कृपया 10 अंकों का सही मोबाइल नंबर लिखें (6-9 से शुरू)"
        : "Please enter a valid 10-digit mobile number"
    }
    if (!form.business.trim()) {
      errs.business = lang === "hi"
        ? "बिजनेस या दुकान का नाम अनिवार्य है"
        : "Business / Brand name is required"
    }
    if (!form.requirement) {
      errs.requirement = lang === "hi"
        ? "वेबसाइट जरूरत चुनें"
        : "Please select your website requirement"
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)

    // Send lead to backend API or fallback
    const apiBase = (import.meta.env.VITE_API_URL || "https://ash-web-owqf.onrender.com").replace(/\/+$/, "");
    try {
      await fetch(`${apiBase}/api/leads/public`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.replace(/[\s-]/g, ""),
          company: form.business.trim(),
          requirement: form.requirement,
          source: "Landing Page Form",
          language: lang,
          createdAt: new Date().toISOString()
        })
      }).catch(() => null)
    } catch {
      // offline fallback
    }

    // Save lead backup in localStorage so zero leads are ever lost
    try {
      const existing = JSON.parse(localStorage.getItem("leadpro_offline_leads") || "[]")
      existing.push({ ...form, submittedAt: new Date().toISOString() })
      localStorage.setItem("leadpro_offline_leads", JSON.stringify(existing))
    } catch {
      // ignore
    }

    setSubmitting(false)
    setSuccess(true)
  }

  if (success) {
    return (
      <section id="contact" className="section bg-slate-50/70 border-t border-slate-100">
        <div className="container-custom">
          <div className="max-w-lg mx-auto text-center bg-white rounded-3xl border border-emerald-100 p-8 sm:p-12 shadow-xl shadow-emerald-500/5">
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-5 text-emerald-600">
              <CheckCircle size={36} />
            </div>
            <h2 className="text-2xl font-display font-bold text-slate-900">
              {lf.successTitle}
            </h2>
            <p className="mt-3 text-slate-600 text-sm leading-relaxed">
              {lf.successMsg}
            </p>
            <p className="mt-4 text-xs text-slate-500 font-medium">
              {lf.urgentMsg}
            </p>
            <a
              href={buildWhatsAppUrl(lang, `[Lead: ${form.name} - ${form.business} (${form.requirement})]`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-lg mt-6 w-full justify-center rounded-xl"
            >
              <MessageCircle size={18} />
              <span>Chat Directly on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    )
  }

  const currentReqs = requirements[lang] || requirements.en

  return (
    <section id="contact" className="section bg-slate-50/70 border-t border-slate-100">
      <div className="container-custom">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start max-w-6xl mx-auto">
          {/* Left Column Copy */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3 py-1 rounded-full uppercase tracking-wider mb-4">
              <Zap size={13} className="text-emerald-600" />
              <span>Instant 15-Minute Response</span>
            </div>

            <h2 className="section-title">
              {lf.title}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500">
                {lf.titleHighlight}
              </span>
            </h2>
            <p className="section-subtitle mt-4">
              {lf.subtitle}
            </p>

            <div className="mt-8 space-y-4">
              {lf.points.map((pt, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                    <CheckCircle size={15} className="text-emerald-600" />
                  </div>
                  <span className="text-slate-700 text-xs sm:text-sm font-medium">{pt}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200/70 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={16} className="text-blue-600 shrink-0" />
              <span>{lf.consent}</span>
            </div>
          </div>

          {/* Right Column Short Form (4 Essential Fields) */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xl shadow-slate-200/40"
          >
            <div className="space-y-4 sm:space-y-5">
              {/* Field 1: Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {lf.nameLabel} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder={lf.namePlaceholder}
                  value={form.name}
                  onChange={e => update("name", e.target.value)}
                  className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/20 ${
                    errors.name ? "border-red-400 bg-red-50/50" : "border-slate-200 focus:border-blue-500"
                  }`}
                />
                {errors.name && <p className="text-xs text-red-500 mt-1 font-medium">{errors.name}</p>}
              </div>

              {/* Field 2: Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {lf.phoneLabel} <span className="text-red-500">*</span>
                </label>
                <div className="flex">
                  <span className="flex items-center px-3.5 bg-slate-100 border border-r-0 border-slate-200 rounded-l-xl text-sm text-slate-600 font-semibold select-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    placeholder={lf.phonePlaceholder}
                    maxLength={10}
                    value={form.phone}
                    onChange={e => update("phone", e.target.value.replace(/\D/g, ""))}
                    className={`w-full rounded-r-xl border px-4 py-3.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/20 ${
                      errors.phone ? "border-red-400 bg-red-50/50" : "border-slate-200 focus:border-blue-500"
                    }`}
                  />
                </div>
                {errors.phone && <p className="text-xs text-red-500 mt-1 font-medium">{errors.phone}</p>}
              </div>

              {/* Field 3: Business Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {lf.businessLabel} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder={lf.businessPlaceholder}
                  value={form.business}
                  onChange={e => update("business", e.target.value)}
                  className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/20 ${
                    errors.business ? "border-red-400 bg-red-50/50" : "border-slate-200 focus:border-blue-500"
                  }`}
                />
                {errors.business && <p className="text-xs text-red-500 mt-1 font-medium">{errors.business}</p>}
              </div>

              {/* Field 4: Requirement */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {lf.reqLabel} <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.requirement}
                  onChange={e => update("requirement", e.target.value)}
                  className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/20 bg-white cursor-pointer ${
                    errors.requirement ? "border-red-400 bg-red-50/50" : "border-slate-200 focus:border-blue-500"
                  }`}
                >
                  <option value="">{lf.reqSelect}</option>
                  {currentReqs.map((r, i) => (
                    <option key={i} value={r}>{r}</option>
                  ))}
                </select>
                {errors.requirement && <p className="text-xs text-red-500 mt-1 font-medium">{errors.requirement}</p>}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-lg w-full mt-7 rounded-xl shadow-lg shadow-blue-600/25 group disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{lf.submitting}</span>
                </>
              ) : (
                <>
                  <Send size={18} />
                  <span>{lf.submitBtn}</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
