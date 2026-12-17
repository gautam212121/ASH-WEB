'use client';
import { Search, Pencil, Code2, Bug, Rocket } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import LeadForm from "@/components/landing/LeadForm"

const STEP_ICONS = [Search, Pencil, Code2, Bug, Rocket]

export default function ProcessPage() {
  const { lang, t } = useLanguage()
  const proc = t.process

  const detailedSteps = [
    {
      num: "01",
      title: lang === "hi" ? "1. अपना आइडिया बताएं" : "1. Share Your Idea",
      time: lang === "hi" ? "स्टेप 1" : "Step 1",
      desc: lang === "hi"
        ? "हम आपकी जरूरत को सुनते हैं और समझते हैं कि आपको कैसी वेबसाइट, ऐप या सॉफ्टवेयर चाहिए।"
        : "We listen to your goals and understand what kind of website, app, or software will help your work most.",
      deliverables: [
        lang === "hi" ? "जरूरत की साफ समझ" : "Clear understanding of your needs",
        lang === "hi" ? "बेस्ट टूल व विकल्प सुझाव" : "Best & simplest options suggested",
        lang === "hi" ? "आसान प्रोजेक्ट रोडमैप" : "Simple step-by-step plan"
      ]
    },
    {
      num: "02",
      title: lang === "hi" ? "2. साफ प्लान व कीमत" : "2. Clear Plan & Quote",
      time: lang === "hi" ? "स्टेप 2" : "Step 2",
      desc: lang === "hi"
        ? "काम शुरू करने से पहले हम फीचर्स, डिलीवरी टाइम और साफ कीमत पहले ही तय कर देते हैं।"
        : "Before starting work, we share a clear list of features, expected timeline, and transparent cost.",
      deliverables: [
        lang === "hi" ? "फीचर्स की पक्की लिस्ट" : "Clear list of features",
        lang === "hi" ? "तय समय और माइलस्टोन" : "Agreed timeline & milestones",
        lang === "hi" ? "बिना छिपे चार्ज के कीमत" : "Simple, honest pricing"
      ]
    },
    {
      num: "03",
      title: lang === "hi" ? "3. साफ डिजाइन" : "3. Clean Design",
      time: lang === "hi" ? "स्टेप 3" : "Step 3",
      desc: lang === "hi"
        ? "हम साफ-सुथरे स्क्रीन डिजाइन करते हैं जो मोबाइल और कंप्यूटर दोनों पर आसानी से चलें।"
        : "We design clean, modern screens that are easy to read and work well on both phones and laptops.",
      deliverables: [
        lang === "hi" ? "मोबाइल व डेस्कटॉप प्रिव्यू" : "Phone & desktop preview",
        lang === "hi" ? "आसान नेविगेशन" : "Easy-to-use layout",
        lang === "hi" ? "आपकी मंजूरी के बाद आगे" : "Your review and approval"
      ]
    },
    {
      num: "04",
      title: lang === "hi" ? "4. निर्माण व टेस्टिंग" : "4. Build & Test",
      time: lang === "hi" ? "स्टेप 4" : "Step 4",
      desc: lang === "hi"
        ? "हमारी टीम प्रोजेक्ट बनाती है और हर पेज, बटन, फॉर्म और लॉगिन को ध्यान से चेक करती है।"
        : "Our team builds your website or software and carefully tests every page, button, and form.",
      deliverables: [
        lang === "hi" ? "साफ और तेज कोडिंग" : "Fast, clean build",
        lang === "hi" ? "सुरक्षित लॉगिन व डेटा जांच" : "Safe login & form checks",
        lang === "hi" ? "पूरा टेस्ट व बग फिक्स" : "Full testing before launch"
      ]
    },
    {
      num: "05",
      title: lang === "hi" ? "5. लॉन्च व सपोर्ट" : "5. Go Live & Support",
      time: lang === "hi" ? "स्टेप 5" : "Step 5",
      desc: lang === "hi"
        ? "हम आपका प्रोजेक्ट लाइव करते हैं, पूरा एक्सेस देते हैं और आगे के अपडेट्स में मदद करते हैं।"
        : "We launch your project online, hand over full access, and stay available for help and updates.",
      deliverables: [
        lang === "hi" ? "लाइव वेबसाइट व SSL सेटअप" : "Live launch with SSL security",
        lang === "hi" ? "पूरा कोड व एडमिन एक्सेस" : "Full code & admin access",
        lang === "hi" ? "लॉन्च के बाद भी सपोर्ट" : "Ongoing help & updates"
      ]
    }
  ]

  return (
    <div className="pt-28 md:pt-32 pb-8">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <span>{proc.tag}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {proc.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {proc.titleHighlight}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {proc.subtitle}
        </p>
      </section>

      <section className="container-custom max-w-4xl mx-auto mb-20">
        <div className="space-y-8 relative">
          <div className="hidden md:block absolute left-8 top-10 bottom-10 w-0.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-blue-300 -z-0" />

          {detailedSteps.map((step, idx) => {
            const StepIcon = STEP_ICONS[idx] || Rocket
            return (
              <div
                key={idx}
                className="group corner-card relative bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm hover:shadow-lg transition-all duration-300 md:ml-16 hover:border-blue-400"
              >
                <div className="md:absolute md:-left-16 md:top-8 mb-4 md:mb-0 w-12 h-12 rounded-full border-2 border-blue-700 bg-white text-blue-700 group-hover:bg-blue-700 group-hover:text-white flex items-center justify-center shadow-md ring-4 ring-white z-10 transition-all duration-300">
                  <StepIcon size={20} strokeWidth={2} />
                </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                  {step.title}
                </h3>
                <span className="inline-flex items-center text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200/60">
                  {step.time}
                </span>
              </div>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                {step.desc}
              </p>

              <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-4 sm:p-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  {lang === "hi" ? "इस स्टेप में क्या होता है:" : "What Happens Here:"}
                </h4>
                <div className="grid sm:grid-cols-3 gap-3">
                  {step.deliverables.map((del, dIdx) => (
                    <div key={dIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                      <span>{del}</span>
                    </div>
                  ))}
                </div>
              </div>
              </div>
            )
          })}
        </div>
      </section>

      <LeadForm />
    </div>
  )
}
