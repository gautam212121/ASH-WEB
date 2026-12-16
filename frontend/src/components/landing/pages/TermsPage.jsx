'use client';
import { FileText, Shield, ArrowLeft } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import Link from "next/link";

export default function TermsPage() {
  const { lang } = useLanguage()

  return (
    <div className="pt-28 md:pt-36 pb-20">
      <div className="container-custom max-w-4xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 mb-8"
        >
          <ArrowLeft size={16} />
          <span>{lang === "hi" ? "होमपेज पर वापस जाएं" : "Back to Home"}</span>
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileText size={22} />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-blue-600">Client Agreement</span>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
                {lang === "hi" ? "सेवा की शर्तें (Terms of Service)" : "Terms of Service"}
              </h1>
            </div>
          </div>

          <p className="text-xs text-slate-400 mb-8">
            Effective Date: November 2026 • Terms for IT Services, Software Engineering & Technical Support
          </p>

          <div className="space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                1. Engagement Scope
              </h2>
              <p>
                This project is provided for IT services only. By commissioning ASHWeb Technologies for web development, custom software, CRM/ERP systems, APIs, or IT maintenance, you enter into an agreement governed by mutually agreed technical scopes, deliverables, timelines, and milestones.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                2. Delivery Timelines & Dependencies
              </h2>
              <p>
                Delivery schedules depend on the agreed technical scope and complexity. Work commences upon confirmation of requirements, milestone agreement, and access to necessary assets or API credentials.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                3. Milestone Payments & Invoicing
              </h2>
              <p>
                Projects are executed on structured milestone billing: an agreed initial deposit to commence UI/UX architecture and frontend engineering, and the remaining final balance upon completion and client approval prior to live domain deployment.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                4. Client Revisions & Approvals
              </h2>
              <p>
                Each engagement includes agreed rounds of technical and UI review covering layout alignment, styling, and functional adjustments as defined in the project scope. Additional feature modules requested after sign-off are scoped separately.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                5. Complete Source Code Ownership
              </h2>
              <p>
                Upon final invoice clearance, 100% full, unencumbered intellectual property rights and complete source code repository files are formally transferred to the client. The client is free to host, modify, or migrate their website at any time without vendor restrictions.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                6. Post-Launch Technical Support
              </h2>
              <p>
                Post-launch technical support, bug fixes, and ongoing system maintenance are provided according to the selected IT engagement or support agreement.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

