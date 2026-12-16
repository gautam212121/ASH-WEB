'use client';
import { useEffect, useState } from "react"
import { Send, MessageCircle, CheckCircle, ArrowRight, ShieldCheck, Zap } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import { CONTACT, buildWhatsAppUrl, projectTypeOptions } from "@/lib/data"
import { API_BASE, apiClient } from "@/lib/api"

export default function LeadForm({ initialRequirement = "", compactModal = false, onSuccessClose = null }) {
  const { lang, t } = useLanguage()
  const siteContent = useSiteContent()
  const activeWhatsapp = siteContent?.header?.whatsapp || CONTACT.whatsapp
  const lf = t.leadForm

  const trimmedInitial = String(initialRequirement || "").trim()
  const initialMatchedType = trimmedInitial
    ? (projectTypeOptions[lang] || projectTypeOptions.en).find(pt => pt.toLowerCase() === trimmedInitial.toLowerCase()) || ""
    : ""

  const [dynamicCategories, setDynamicCategories] = useState([])
  const [form, setForm] = useState(() => ({
    name: "",
    phone: "",
    business: "",
    projectType: trimmedInitial ? (initialMatchedType || "__other__") : "",
    requirement: trimmedInitial ? (initialMatchedType || trimmedInitial) : "",
    extraDetails: "",
    categoryId: "",
    categorySlug: "",
    subType: "",
    categoryData: {}
  }))
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    let active = true
    fetch(`${API_BASE}/api/public/lead-categories`, { credentials: 'include' })
      .then(res => (res.ok ? res.json() : null))
      .then(json => {
        if (active && Array.isArray(json?.data)) {
          setDynamicCategories(json.data)
          if (trimmedInitial && json.data.length > 0) {
            setForm(prev => (prev.categoryId ? prev : { ...prev, categoryId: "__custom__" }))
          }
        }
      })
      .catch(() => {})
    return () => { active = false }
  }, [trimmedInitial])

  const usingDynamicCategories = dynamicCategories.length > 0 && form.categoryId !== "__custom__"
  const selectedCategory = dynamicCategories.find(c => c.id === form.categoryId) || null
  const currentProjectTypes = projectTypeOptions[lang] || projectTypeOptions.en
  const visibleCustomFields = (selectedCategory?.fieldsSchema || []).filter(field => {
    if (!field?.appliesToSubType) return true
    if (!form.subType) return true
    return field.appliesToSubType === form.subType
  })

  const update = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }))
  }

  const handleCategorySelect = (categoryId) => {
    if (categoryId === "__custom__") {
      setForm(prev => ({
        ...prev,
        categoryId: "__custom__",
        categorySlug: "",
        subType: "",
        projectType: "",
        requirement: "",
        categoryData: {}
      }))
    } else {
      const cat = dynamicCategories.find(c => c.id === categoryId) || null
      setForm(prev => ({
        ...prev,
        categoryId,
        categorySlug: cat?.slug || "",
        projectType: cat?.name || "",
        requirement: cat?.name || "",
        subType: cat?.subTypes?.[0]?.key || "",
        categoryData: {}
      }))
    }
    setErrors(prev => ({ ...prev, requirement: "", projectType: "" }))
  }

  const handleProjectTypeSelect = (projectType) => {
    setForm(prev => ({
      ...prev,
      projectType,
      requirement: projectType === "__other__" ? prev.requirement : projectType
    }))
    setErrors(prev => ({ ...prev, projectType: "", requirement: "" }))
  }

  const getEffectiveSubmissionRequirement = () => {
    if (usingDynamicCategories && selectedCategory) {
      const subLabel = selectedCategory.subTypes?.find(st => st.key === form.subType)?.label
      const base = subLabel ? `${selectedCategory.name} (${subLabel})` : selectedCategory.name
      return form.extraDetails.trim() ? `${base} — ${form.extraDetails.trim()}` : base
    }
    if (form.projectType === "__other__") {
      return form.requirement.trim()
    }
    return form.extraDetails.trim()
      ? `${form.projectType} — ${form.extraDetails.trim()}`
      : form.projectType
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
    if (dynamicCategories.length > 0 && form.categoryId !== "__custom__") {
      if (!form.categoryId) {
        errs.requirement = lang === "hi"
          ? "कृपया प्रोजेक्ट टाइप / कैटेगरी चुनें"
          : "Please select a project category"
      }
    } else if (!form.projectType) {
      errs.projectType = lang === "hi"
        ? "कृपया चुनें कि आपको किस टाइप का प्रोजेक्ट बनवाना है"
        : "Please select what type of project you want"
    } else if (form.projectType === "__other__" && !form.requirement.trim()) {
      errs.requirement = lang === "hi"
        ? "कृपया अपने प्रोजेक्ट के बारे में लिखें"
        : "Please specify your project requirement"
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    const effectiveRequirement = getEffectiveSubmissionRequirement()
    const effectiveProjectType = usingDynamicCategories && selectedCategory
      ? selectedCategory.name
      : (form.projectType === "__other__" ? form.requirement.trim() : form.projectType)
    const payloadCategoryData = {
      ...(form.categoryData || {}),
      ...(effectiveProjectType ? { projectType: effectiveProjectType } : {})
    }

    try {
      await apiClient('/api/leads/public', {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.replace(/[\s-]/g, ""),
          company: form.business.trim(),
          requirement: effectiveRequirement,
          categoryId: usingDynamicCategories ? form.categoryId || undefined : undefined,
          categorySlug: usingDynamicCategories ? form.categorySlug || undefined : undefined,
          subType: usingDynamicCategories ? form.subType || undefined : undefined,
          categoryData: Object.keys(payloadCategoryData).length ? payloadCategoryData : undefined,
          source: "Landing Page Form",
          language: lang
        })
      })
    } catch (error) {
      setErrors({ submit: error.message || (lang === "hi" ? "सबमिट नहीं हो सका" : "Unable to submit the form") })
      setSubmitting(false)
      return
    }

    setForm(prev => ({ ...prev, requirement: effectiveRequirement }))
    setSubmitting(false)
    setSuccess(true)
  }

  if (success) {
    const successBox = (
      <div className="max-w-lg mx-auto text-center bg-white rounded-3xl border border-emerald-100 p-8 sm:p-10 shadow-xl shadow-emerald-500/5">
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
          href={buildWhatsAppUrl(lang, `[Lead: ${form.name} - ${form.business} (${form.requirement})]`, activeWhatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-whatsapp btn-lg mt-6 w-full justify-center rounded-xl"
        >
          <MessageCircle size={18} />
          <span>Chat Directly on WhatsApp</span>
        </a>
        {onSuccessClose && (
          <button
            type="button"
            onClick={onSuccessClose}
            className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {lang === "hi" ? "बंद करें" : "Close"}
          </button>
        )}
      </div>
    )
    if (compactModal) return successBox
    return (
      <section id="contact" className="section bg-slate-50/70 border-t border-slate-100">
        <div className="container-custom">
          {successBox}
        </div>
      </section>
    )
  }

  const renderProjectTypeSelect = () => (
    <select
      value={form.projectType}
      onChange={e => handleProjectTypeSelect(e.target.value)}
      className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/20 bg-white cursor-pointer ${
        errors.projectType ? "border-red-400 bg-red-50/50" : "border-slate-200 focus:border-blue-500"
      }`}
    >
      <option value="">{lf.reqSelect}</option>
      {currentProjectTypes.map(pt => (
        <option key={pt} value={pt}>{pt}</option>
      ))}
      <option value="__other__">
        {lang === "hi" ? "अन्य / कस्टम प्रोजेक्ट (लिखें)" : "Other / Custom Project (Specify)"}
      </option>
    </select>
  )

  const formElement = (
          <form
            onSubmit={handleSubmit}
            noValidate
            className={compactModal
              ? "bg-white rounded-2xl border border-slate-200 p-5 sm:p-6"
              : "lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xl shadow-slate-200/40"
            }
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

              {/* Field 4: Dynamic Category / Project Type Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {lf.reqLabel} <span className="text-red-500">*</span>
                </label>
                {dynamicCategories.length > 0 ? (
                  <select
                    value={form.categoryId}
                    onChange={e => handleCategorySelect(e.target.value)}
                    className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/20 bg-white cursor-pointer ${
                      errors.requirement ? "border-red-400 bg-red-50/50" : "border-slate-200 focus:border-blue-500"
                    }`}
                  >
                    <option value="">{lf.reqSelect}</option>
                    {dynamicCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                    <option value="__custom__">
                      {lang === "hi" ? "अन्य / कस्टम प्रोजेक्ट टाइप" : "Other / Custom Project Type"}
                    </option>
                  </select>
                ) : renderProjectTypeSelect()}
                {errors.projectType && dynamicCategories.length === 0 && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.projectType}</p>
                )}
                {dynamicCategories.length > 0 && errors.requirement && form.categoryId !== "__custom__" && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.requirement}</p>
                )}
              </div>

              {dynamicCategories.length > 0 && form.categoryId === "__custom__" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {lang === "hi" ? "प्रोजेक्ट टाइप चुनें" : "Choose Project Type"} <span className="text-red-500">*</span>
                  </label>
                  {renderProjectTypeSelect()}
                  {errors.projectType && <p className="text-xs text-red-500 mt-1 font-medium">{errors.projectType}</p>}
                </div>
              )}

              {(!usingDynamicCategories || form.categoryId === "__custom__") && form.projectType === "__other__" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {lf.otherSpecifyLabel} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder={lf.otherSpecifyPlaceholder}
                    value={form.requirement}
                    onChange={e => update("requirement", e.target.value)}
                    className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/20 ${
                      errors.requirement ? "border-red-400 bg-red-50/50" : "border-slate-200 focus:border-blue-500"
                    }`}
                  />
                  {errors.requirement && <p className="text-xs text-red-500 mt-1 font-medium">{errors.requirement}</p>}
                </div>
              )}

              {selectedCategory?.subTypes?.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {lang === "hi" ? "सब-टाइप" : "Sub-Type"}
                  </label>
                  <select
                    value={form.subType}
                    onChange={e => update("subType", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 focus:border-blue-500 px-4 py-3.5 text-sm outline-none bg-white"
                  >
                    {selectedCategory.subTypes.map(st => (
                      <option key={st.key} value={st.key}>{st.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {visibleCustomFields.map(field => (
                <div key={field.key}>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={form.categoryData?.[field.key] || ''}
                      onChange={e => update("categoryData", { ...form.categoryData, [field.key]: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 focus:border-blue-500 px-4 py-3.5 text-sm outline-none bg-white"
                    >
                      <option value="">Select {field.label}</option>
                      {(field.options || []).map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      rows={2}
                      placeholder={field.placeholder || ''}
                      value={form.categoryData?.[field.key] || ''}
                      onChange={e => update("categoryData", { ...form.categoryData, [field.key]: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 focus:border-blue-500 px-4 py-3 text-sm outline-none"
                    />
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                      placeholder={field.placeholder || ''}
                      value={form.categoryData?.[field.key] || ''}
                      onChange={e => update("categoryData", { ...form.categoryData, [field.key]: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 focus:border-blue-500 px-4 py-3.5 text-sm outline-none"
                    />
                  )}
                </div>
              ))}

              {((usingDynamicCategories && form.categoryId) || (form.projectType && form.projectType !== "__other__")) && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {lf.extraLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={lf.extraPlaceholder}
                    value={form.extraDetails}
                    onChange={e => update("extraDetails", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 focus:border-blue-500 px-4 py-3.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              )}
            </div>

            {/* Submit Button */}
            {errors.submit && <p className="text-sm text-red-500 mt-4 font-medium">{errors.submit}</p>}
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
  )

  if (compactModal) {
    return formElement
  }

  return (
    <section id="contact" className="section bg-slate-50/70 border-t border-slate-100">
      <div className="container-custom">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start max-w-6xl mx-auto">
          {/* Left Column Copy */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200/70 px-3 py-1 rounded-full uppercase tracking-wider mb-4">
              <Zap size={13} className="text-blue-600" />
              <span>{lf.tag}</span>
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

          {formElement}
        </div>
      </div>
    </section>
  )
}
