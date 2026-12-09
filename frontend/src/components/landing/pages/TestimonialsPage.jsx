'use client';
import { Star, ShieldCheck, CheckCircle2, Quote, Sparkles, MessageCircle } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { buildWhatsAppUrl } from "@/lib/data"
import LeadForm from "@/components/landing/LeadForm"

export default function TestimonialsPage() {
  const { lang, t } = useLanguage()
  const test = t.testimonials

  const allReviews = [
    ...test.items,
    {
      quote: lang === "hi"
        ? "पहले हमने एक लोकल डेवलपर से वेबसाइट बनवाई थी जो 1 महीने में भी पूरी नहीं हुई। ASHWeb ने सिर्फ 4 दिन में हमारी पूरी साइट लाइव कर दी। गूगल मैप्स से अब रोजाना नए ग्राहक फोन कर रहे हैं।"
        : "We previously hired a freelancer who dragged the project for over a month. ASHWeb completed and deployed our clinic portal in 4 business days. The WhatsApp booking integration alone brought 40+ patients this month.",
      author: "Dr. Manish Aggarwal",
      designation: "Director, Care PolyClinic",
      city: "Gurugram, Haryana",
      rating: 5,
      verified: "Verified Client"
    },
    {
      quote: lang === "hi"
        ? "हमारे रियल एस्टेट प्रोजेक्ट्स के लिए लीड जनरेशन लैंडिंग पेज बनवाया। स्पीड बहुत फास्ट है और विज्ञापन खर्च पर मिलने वाली कॉल्स 3 गुना बढ़ गईं।"
        : "Engineered our luxury villa showcase landing page for Meta Ads. The load speed is lightning fast and our cost-per-lead dropped by 42%. Truly top-tier engineering.",
      author: "Pooja Hegde",
      designation: "Marketing Head, GreenStone Realty",
      city: "Hyderabad, Telangana",
      rating: 5,
      verified: "Verified Client"
    }
  ]

  return (
    <div className="pt-28 md:pt-36 pb-20">
      {/* Header */}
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

        {/* Rating Breakdown Pill */}
        <div className="mt-8 inline-flex flex-col sm:flex-row items-center gap-4 bg-slate-50 border border-slate-200 px-6 py-3.5 rounded-2xl shadow-sm">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={18} className="fill-amber-400 text-amber-400" />
            ))}
          </div>
          <span className="text-sm font-bold text-slate-800">
            {test.ratingText}
          </span>
          <div className="hidden sm:block w-px h-5 bg-slate-300" />
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <ShieldCheck size={16} className="text-emerald-600" />
            <span>100% Verified Indian Business Reviews</span>
          </div>
        </div>
      </section>

      {/* Reviews Grid */}
      <section className="container-custom mb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {allReviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/90 p-7 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between relative group hover:border-blue-400"
            >
              <div>
                {/* Star rating and quote icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Quote size={24} className="text-blue-100 group-hover:text-blue-300 transition-colors" />
                </div>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed italic mb-6">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>

              {/* Author & Designation Info */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="font-display font-bold text-slate-900 text-sm">
                    {rev.author}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {rev.designation} • <span className="font-medium text-slate-600">{rev.city}</span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2 py-0.5 rounded-md border border-emerald-200/60">
                  <CheckCircle2 size={11} className="text-emerald-600" />
                  <span>{rev.verified}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Inquiry Form */}
      <LeadForm />
    </div>
  )
}

