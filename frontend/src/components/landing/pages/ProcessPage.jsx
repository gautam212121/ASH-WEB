'use client';
import { CheckCircle2, Clock, Sparkles, FileCheck, Layers, Rocket, PhoneCall } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import LeadForm from "@/components/landing/LeadForm"

export default function ProcessPage() {
  const { lang, t } = useLanguage()
  const proc = t.process

  const detailedSteps = [
    {
      num: "01",
      icon: PhoneCall,
      title: lang === "hi" ? "1. टेक्निकल रिक्वायरमेंट डिस्कवरी" : "1. Technical Requirement Discovery",
      time: lang === "hi" ? "चरण 1" : "Phase 1",
      desc: lang === "hi"
        ? "हम आपकी IT आवश्यकताओं, यूजर रोल्स, सिस्टम इंटीग्रेशन और टेक्निकल श्रेणी का विश्लेषण करते हैं।"
        : "We review your technical objectives, user roles, data workflows, integrations, and IT service category scope.",
      deliverables: [
        lang === "hi" ? "टेक्निकल स्कोप व रिक्वायरमेंट रिव्यू" : "Technical Scope & Requirement Review",
        lang === "hi" ? "आर्किटेक्चर व टेक स्टैक सुझाव" : "Architecture & Stack Recommendation",
        lang === "hi" ? "स्पष्ट प्रोजेक्ट रोडमैप" : "Transparent Project Roadmap"
      ]
    },
    {
      num: "02",
      icon: FileCheck,
      title: lang === "hi" ? "2. सिस्टम आर्किटेक्चर व डेटाबेस स्कोप" : "2. System Architecture & Database Scope",
      time: lang === "hi" ? "चरण 2" : "Phase 2",
      desc: lang === "hi"
        ? "डेटाबेस स्कीमा, API कॉन्ट्रैक्ट्स, मॉड्यूल बाउंड्री और डिलीवरी माइलस्टोन्स को स्पष्ट रूप से तय किया जाता है।"
        : "Database schemas, API endpoints, role permissions, and milestone deliverables are documented clearly before development.",
      deliverables: [
        lang === "hi" ? "डेटाबेस व API स्पेसिफिकेशन" : "Database & API Specification",
        lang === "hi" ? "मॉड्यूल व परमिशन मैपिंग" : "Module & Role Permission Mapping",
        lang === "hi" ? "माइलस्टोन डिलीवरी शेड्यूल" : "Milestone Delivery Schedule"
      ]
    },
    {
      num: "03",
      icon: Layers,
      title: lang === "hi" ? "3. UI/UX व मॉड्यूलर इंटरफेस डिजाइन" : "3. UI/UX & Modular Interface Design",
      time: lang === "hi" ? "चरण 3" : "Phase 3",
      desc: lang === "hi"
        ? "डेस्कटॉप, टैबलेट और मोबाइल के लिए क्लीन, रिस्पॉन्सिव और सुलभ यूजर इंटरफेस तैयार किए जाते हैं।"
        : "Responsive, component-driven interfaces are structured for web portals, admin dashboards, and mobile views.",
      deliverables: [
        lang === "hi" ? "रिस्पॉन्सिव स्क्रीन प्रिव्यू" : "Responsive Screen & Flow Preview",
        lang === "hi" ? "क्लीन कंपोनेंट सिस्टम" : "Clean Component System",
        lang === "hi" ? "इंटरफेस रिव्यू व अप्रूवल" : "Interface Review & Sign-Off"
      ]
    },
    {
      num: "04",
      icon: CheckCircle2,
      title: lang === "hi" ? "4. फुल-स्टैक इंजीनियरिंग व QA टेस्टिंग" : "4. Full-Stack Engineering & QA Testing",
      time: lang === "hi" ? "चरण 4" : "Phase 4",
      desc: lang === "hi"
        ? "क्लीन कोड, इनपुट वैलिडेशन, RBAC सुरक्षा और फंक्शनल QA टेस्टिंग के साथ सिस्टम तैयार किया जाता है।"
        : "Developers implement frontend, backend APIs, validation, RBAC checks, and thorough QA verification.",
      deliverables: [
        lang === "hi" ? "फ्रंटएंड व बैकएंड इंटीग्रेशन" : "Frontend & Backend Integration",
        lang === "hi" ? "सुरक्षा व परमिशन वैलिडेशन" : "Auth, Validation & RBAC Checks",
        lang === "hi" ? "फंक्शनल QA व बग रेजोल्यूशन" : "Functional QA & Bug Resolution"
      ]
    },
    {
      num: "05",
      icon: Rocket,
      title: lang === "hi" ? "5. डिप्लॉयमेंट, हैंडओवर व IT सपोर्ट" : "5. Deployment, Handover & IT Support",
      time: lang === "hi" ? "चरण 5" : "Phase 5",
      desc: lang === "hi"
        ? "प्रोडक्शन डिप्लॉयमेंट, रिपॉजिटरी हैंडओवर और पोस्ट-लॉन्च टेक्निकल मेंटेनेंस प्रदान किया जाता है।"
        : "Your platform is deployed to production with SSL, repository access, technical documentation, and ongoing support.",
      deliverables: [
        lang === "hi" ? "प्रोडक्शन व SSL डिप्लॉयमेंट" : "Production & SSL Deployment",
        lang === "hi" ? "पूर्ण सोर्स कोड रिपॉजिटरी" : "Source Code Repository Handover",
        lang === "hi" ? "निरंतर IT मेंटेनेंस व सपोर्ट" : "Ongoing IT Maintenance & Support"
      ]
    }
  ]

  return (
    <div className="pt-28 md:pt-36 pb-20">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <Sparkles size={15} className="text-blue-600" />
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
            const IconComponent = step.icon
            return (
              <div
                key={idx}
                className="relative bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm hover:shadow-xl transition-all duration-300 md:ml-16 group hover:border-blue-400"
              >
                <div className="md:absolute md:-left-16 md:top-8 mb-4 md:mb-0 w-12 h-12 rounded-2xl bg-blue-600 text-white font-display font-black text-lg flex items-center justify-center shadow-lg shadow-blue-600/30 ring-4 ring-white z-10">
                  {step.num}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <IconComponent size={20} className="text-blue-600 shrink-0" />
                    <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                      {step.title}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200/60">
                    <Clock size={13} />
                    <span>{step.time}</span>
                  </span>
                </div>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  {step.desc}
                </p>

                <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-4 sm:p-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    {lang === "hi" ? "इस चरण के प्रमुख आउटपुट:" : "Key Deliverables in This Phase:"}
                  </h4>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {step.deliverables.map((del, dIdx) => (
                      <div key={dIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 font-medium">
                        <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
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
