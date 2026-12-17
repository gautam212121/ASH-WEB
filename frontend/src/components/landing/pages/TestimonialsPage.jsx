'use client';
import { useLanguage } from "@/context/LanguageContext"
import LeadForm from "@/components/landing/LeadForm"
import PageBanner from "@/components/landing/PageBanner"

export default function TestimonialsPage() {
  const { lang, t } = useLanguage()
  const test = t.testimonials

  const extraStandards = [
    {
      quote: lang === "hi"
        ? "हर वेबसाइट और सॉफ्टवेयर में डेटा और बैकएंड को साफ व व्यवस्थित रखा जाता है, ताकि सिस्टम तेज़ चले और आगे बढ़ाना आसान हो।"
        : "Your website and software data is organized cleanly so everything runs smoothly and stays easy to update later.",
      author: lang === "hi" ? "साफ कोड और व्यवस्थित डेटा" : "Organized Code & Data",
      designation: lang === "hi" ? "डेटाबेस व बैकएंड क्वालिटी" : "Clean Database & Backend Setup",
      city: lang === "hi" ? "भरोसेमंद सिस्टम" : "Reliable Systems",
      verified: lang === "hi" ? "जांचा हुआ" : "Verified"
    },
    {
      quote: lang === "hi"
        ? "वेबसाइट और सॉफ्टवेयर बनाने के साथ-साथ हम क्लाउड होस्टिंग, बग फिक्स, जांच और हर दिन के तकनीकी सपोर्ट में भी साथ देते हैं।"
        : "Along with building your website or software, we handle hosting setup, bug fixes, testing, and ongoing technical support.",
      author: lang === "hi" ? "होस्टिंग, फिक्स और सपोर्ट" : "Hosting, Fixes & Care",
      designation: lang === "hi" ? "क्लाउड, टेस्टिंग और सपोर्ट" : "Hosting, Testing & Tech Support",
      city: lang === "hi" ? "पूरी IT मदद" : "Complete IT Help",
      verified: lang === "hi" ? "ऑल-इन-वन" : "All-In-One"
    }
  ]

  const allStandards = [...test.items, ...extraStandards]

  return (
    <div className="pt-[72px] pb-8">
      <PageBanner
        image="/images/bg-tech.webp"
        tag={test.tag}
        title={test.title}
        titleHighlight={test.titleHighlight}
        subtitle={test.subtitle}
      >
        <div className="mt-8 inline-flex items-center bg-white/90 border border-slate-200 px-6 py-3 rounded-2xl shadow-sm">
          <span className="text-sm font-bold text-slate-800">
            {test.ratingText}
          </span>
        </div>
      </PageBanner>

      <section className="container-custom mb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {allStandards.map((item, idx) => (
            <div
              key={idx}
              className="corner-card bg-white rounded-2xl border border-slate-200/90 p-7 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between hover:border-blue-400"
            >
              <div>
                <span className="inline-block bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-md border border-emerald-200/60 mb-4">
                  {item.verified}
                </span>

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
