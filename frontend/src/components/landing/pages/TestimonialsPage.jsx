'use client';
import { ShieldCheck, CheckCircle2, Layers, Sparkles } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import LeadForm from "@/components/landing/LeadForm"

export default function TestimonialsPage() {
  const { lang, t } = useLanguage()
  const test = t.testimonials

  const extraStandards = [
    {
      quote: lang === "hi"
        ? "हर वेब एप्लिकेशन और बैकएंड सर्विस में डेटाबेस स्कीमा, माइग्रेशन और API वैलिडेशन को साफ और डॉक्यूमेंटेड रखा जाता है।"
        : "Database schemas, migrations, and API request validation are structured cleanly so systems stay predictable and easy to extend.",
      author: lang === "hi" ? "क्लीन डेटा व API डिजाइन" : "Clean Data & API Design",
      designation: lang === "hi" ? "Prisma / SQL व REST मानक" : "Prisma / SQL & REST Standards",
      city: lang === "hi" ? "बैकएंड मानक" : "Backend Reliability",
      verified: lang === "hi" ? "वैलिडेटेड" : "Validated"
    },
    {
      quote: lang === "hi"
        ? "प्रमुख वेब डेवलपमेंट के साथ हम क्लाउड डिप्लॉयमेंट, वर्जन कंट्रोल, बग ट्रैकिंग और अन्य IT श्रेणियों के लिए भी निरंतर तकनीकी सहायता प्रदान करते हैं।"
        : "Beyond web development, we support cloud deployments, version control, bug tracking, QA verification, and other IT categories.",
      author: lang === "hi" ? "अन्य IT सर्विसेज कवरेज" : "Extended IT Services Coverage",
      designation: lang === "hi" ? "क्लाउड, QA व टेक्निकल सपोर्ट" : "Cloud, QA & Technical Support",
      city: lang === "hi" ? "संपूर्ण IT" : "Full IT Scope",
      verified: lang === "hi" ? "मल्टी-कैटेगरी" : "Multi-Category"
    }
  ]

  const allStandards = [...test.items, ...extraStandards]

  return (
    <div className="pt-28 md:pt-36 pb-20">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <Sparkles size={15} className="text-blue-600" />
          <span>{test.tag}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {test.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {test.titleHighlight}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {test.subtitle}
        </p>

        <div className="mt-8 inline-flex flex-col sm:flex-row items-center gap-4 bg-slate-50 border border-slate-200 px-6 py-3.5 rounded-2xl shadow-sm">
          <ShieldCheck size={18} className="text-blue-600 shrink-0" />
          <span className="text-sm font-bold text-slate-800">
            {test.ratingText}
          </span>
        </div>
      </section>

      <section className="container-custom mb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {allStandards.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/90 p-7 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between relative group hover:border-blue-400"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Layers size={20} />
                  </div>
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-md border border-emerald-200/60">
                    <CheckCircle2 size={11} className="text-emerald-600" />
                    <span>{item.verified}</span>
                  </span>
                </div>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-6">
                  {item.quote}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h4 className="font-display font-bold text-slate-900 text-sm">
                  {item.author}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {item.designation} • <span className="font-medium text-blue-700">{item.city}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <LeadForm />
    </div>
  )
}
