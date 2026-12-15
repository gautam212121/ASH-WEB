export const CONTACT = {
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "contact@ashwebsite.com",
  instagram: "https://instagram.com",
  linkedin: "https://linkedin.com",
  whatsappMessageEn: "Hello ASHWeb! I want to build a high-converting website for my business. Please share your project packages, portfolio, and expected delivery timeline.",
  whatsappMessageHi: "Namaste ASHWeb! Mujhe apne business ke liye professional website banwani hai. Kripya pricing packages aur delivery timeline share karein."
};

export const buildWhatsAppUrl = (lang = "en", extra = "") => {
  const baseMsg = lang === "hi" ? CONTACT.whatsappMessageHi : CONTACT.whatsappMessageEn;
  const text = encodeURIComponent(baseMsg + (extra ? " " + extra : ""));
  return `https://wa.me/${CONTACT.whatsapp}?text=${text}`;
};

export const translations = {
  en: {
    nav: {
      services: "Services",
      portfolio: "Case Studies",
      packages: "Packages",
      reviews: "Testimonials",
      process: "How It Works",
      faq: "FAQ",
      whatsapp: "WhatsApp Us",
      consultation: "Get Free Audit",
      langSwitch: "हिन्दी"
    },
    hero: {
      tag: "India's Premier Web Engineering & CRO Agency",
      titleLine1: "We Build High-Converting Websites That Turn",
      titleHighlight: "Visitors Into High-Paying Clients",
      titleLine2: "Delivered Live in 3–5 Working Days",
      valuePill: "⚡ Google Core Web Vitals <1.2s • Mobile-First UX • Local SEO Ready",
      subtitle: "Stop losing valuable inquiries to your competitors. We engineer bespoke business websites built to rank on Google search, build unshakeable credibility, and drive automated inbound sales leads.",
      primaryCta: "Claim Your Free Consultation",
      secondaryCta: "Talk on WhatsApp",
      supportingText: "Transparent fixed-scope packages from ₹4,999 • No hidden charges • 100% Full Code Ownership",
      badges: [
        "120+ Verified Projects Delivered",
        "4.9★ Rating on Google Reviews",
        "Milestone-Based Advance Guarantee",
        "30 Days Dedicated Post-Launch Support"
      ]
    },
    trustStrip: {
      metrics: [
        { value: "120+", label: "Websites Delivered Across India" },
        { value: "4.9★", label: "Average Google Reviews Rating" },
        { value: "3–5 Days", label: "Guaranteed Turnaround Target" },
        { value: "₹4,999", label: "Transparent Starting Package" }
      ],
      logosTitle: "Trusted by Ambitious Founders & Local Business Leaders Across India",
      logos: [
        { name: "Verma Electricals", city: "Delhi NCR", type: "Industrial Wholesale" },
        { name: "Aura Dental Care", city: "Bengaluru", type: "Healthcare Clinic" },
        { name: "Saffron Lounge", city: "Jaipur", type: "Fine Dining & Bar" },
        { name: "Skyline Realty", city: "Mumbai", type: "Luxury Real Estate" },
        { name: "Apex Career Institute", city: "Kota", type: "Education Academy" },
        { name: "Zenith Legal Advisors", city: "Chandigarh", type: "Corporate Law" }
      ]
    },
    beforeAfter: {
      tag: "Business Impact Analysis",
      title: "Why Modern Website Architecture",
      titleHighlight: "Directly Multiplies Your Revenue",
      subtitle: "See the clear operational and revenue gap between an outdated social-only presence and an engineered high-converting website.",
      before: {
        badge: "❌ Outdated Website / Instagram-Only Presence",
        points: [
          "Takes 6–8 seconds to load — 53% of mobile visitors abandon immediately",
          "Broken responsive grid — unreadable typography and tiny tap targets",
          "Zero Google search ranking — local buyers find your competitors first",
          "No automated conversion flow — chat inquiries get buried and forgotten",
          "Perceived as small-scale — high-ticket clients question your reliability"
        ]
      },
      after: {
        badge: "✅ Engineered High-Conversion ASHWeb Portal",
        points: [
          "Sub-1.5 second loading speed — optimized for Google Core Web Vitals",
          "100% fluid mobile UX engineered specifically for thumb navigation",
          "Local SEO & Schema markup — ranks for high-intent 'service near me' queries",
          "1-tap floating WhatsApp & structured lead capture forms sync instantly",
          "Enterprise aesthetic — commands higher prices and builds immediate authority"
        ]
      }
    },
    problem: {
      tag: "The Growth Bottleneck",
      title: "Why Relying Exclusively on Social Media",
      titleHighlight: "Severely Restricts Your Growth",
      subtitle: "Over 82% of premium buyers search Google before hiring a service or transferring funds. Without an authoritative website, you hand over high-ticket sales to competitors every day.",
      items: [
        {
          icon: "Search",
          title: "Invisible on Google Searches",
          desc: "When high-value clients search for your services in your city, competitors rank first while your business remains completely undiscovered."
        },
        {
          icon: "ShieldAlert",
          title: "Severe Trust Deficit",
          desc: "B2B and corporate clients will not risk working with vendors who only have an Instagram handle and no official verifiable domain."
        },
        {
          icon: "Clock",
          title: "Hours Wasted Sending Price Lists",
          desc: "Manually typing rates and sending PDF brochures 30 times a day on WhatsApp drains hours of productive business development time."
        },
        {
          icon: "MessageSquare",
          title: "Third-Party Platform Lock-in",
          desc: "Algorithm changes or temporary WhatsApp restrictions can halt customer reach overnight. You do not own social platforms."
        },
        {
          icon: "TrendingDown",
          title: "Losing Orders to Competitors",
          desc: "Modern customers favor businesses with transparent service portfolios, verified customer reviews, and instant appointment booking."
        },
        {
          icon: "Frown",
          title: "Lost Leads & Unrecorded Inquiries",
          desc: "Unorganized chat threads result in zero CRM visibility. Inquiries slip through the cracks without structured automated follow-ups."
        }
      ]
    },
    solution: {
      tag: "Full-Stack Solution",
      title: "Complete Digital Presence Engine",
      titleHighlight: "Engineered For Inbound Lead Flow",
      subtitle: "We don't sell generic templates. We build custom-engineered digital sales funnels tailored to your exact industry and target buyer psychology.",
      items: [
        {
          icon: "Palette",
          title: "Bespoke Brand UI/UX",
          desc: "Clean modern typography, custom brand assets, and intuitive information architecture that positions you as the market leader."
        },
        {
          icon: "Smartphone",
          title: "Thumb-First Mobile Layout",
          desc: "Every component is built for one-handed smartphone usage, with 48px+ touch targets and fluid animations."
        },
        {
          icon: "MessageCircle",
          title: "Direct WhatsApp Deep Links",
          desc: "Strategic floating and inline WhatsApp triggers with pre-filled buyer intents that drive friction-free direct conversations."
        },
        {
          icon: "FileText",
          title: "4-Field High-Converting Forms",
          desc: "Eliminates form abandonment by capturing only essential qualifying parameters: Name, Phone, Brand, and Requirement."
        },
        {
          icon: "Search",
          title: "Local SEO & Schema Markup",
          desc: "Includes complete technical SEO, Google Maps integration, Open Graph cards, and structured breadcrumb schema."
        },
        {
          icon: "Zap",
          title: "Rapid 3–5 Days Turnaround",
          desc: "Our battle-tested component framework allows us to design, develop, test, and deploy standard portals in under a week."
        }
      ]
    },
    services: {
      tag: "Tailored Capabilities",
      title: "Website Development & Design Services",
      titleHighlight: "Tailored to Your Sector",
      subtitle: "From single-page high-converting ad landing pages to full-scale enterprise e-commerce portals.",
      items: [
        "Corporate & Business Websites",
        "Local Service Company Portals",
        "High-Converting Ad Landing Pages",
        "E-Commerce & Online Catalogs",
        "Restaurant & Digital QR Menus",
        "Real Estate & Property Portals",
        "Doctor & Healthcare Portals",
        "Coaching & EdTech Portals",
        "CA & Financial Consultancy Sites",
        "Legacy Website Redesign & Revamp",
        "Core Web Vitals Speed Optimization",
        "Meta & Google Ads Conversion Funnels"
      ]
    },
    portfolio: {
      tag: "Real Client Work",
      title: "Recent Client Success Stories &",
      titleHighlight: "Verifiable Revenue Growth",
      subtitle: "Explore live design mockups engineered specifically to out-convert competitors in real-world Indian commercial markets.",
      items: [
        {
          client: "Saffron Bistro & Lounge",
          category: "Hospitality & Restaurant",
          city: "Jaipur, Rajasthan",
          title: "Digital QR Menu & Direct Table Reservation Engine",
          result: "+180% Online Table Bookings in 30 Days",
          metric: "45+ Daily Direct Enquiries",
          gradient: "from-orange-500 via-amber-500 to-red-500",
          emoji: "🍽️",
          tags: ["Digital QR Menu", "WhatsApp Booking", "Google Maps Sync"]
        },
        {
          client: "Skyline Realty Partners",
          category: "Real Estate & Housing",
          city: "Mumbai, Maharashtra",
          title: "Luxury Property Showcase & Site Visit Portal",
          result: "3.2x Lead Conversion on Meta Ads",
          metric: "₹1.4 Cr In Property Deals Influenced",
          gradient: "from-blue-600 via-indigo-600 to-slate-800",
          emoji: "🏢",
          tags: ["Property Filters", "Site Visit Leads", "Sub-1.2s Load"]
        },
        {
          client: "Aura Dental & Cosmetic Care",
          category: "Healthcare & Clinic",
          city: "Bengaluru, Karnataka",
          title: "Patient Appointment & Doctor Credential Portal",
          result: "+240% Google Local Search Enquiries",
          metric: "60+ Monthly Patient Bookings",
          gradient: "from-emerald-500 via-teal-600 to-cyan-600",
          emoji: "🩺",
          tags: ["Doctor Profiles", "Appointment Form", "Local SEO Ready"]
        },
        {
          client: "Apex IIT-JEE Academy",
          category: "Education & Coaching",
          city: "Kota / Delhi",
          title: "Course Curriculum & Demo Class Registration Portal",
          result: "350+ Demo Registrations In First Month",
          metric: "95% Reduction in Manual Calling",
          gradient: "from-purple-600 via-indigo-600 to-pink-600",
          emoji: "🎓",
          tags: ["Demo Class Form", "Syllabus Download", "Topper Showcase"]
        },
        {
          client: "Verma Electricals & Spares",
          category: "B2B Manufacturing & Retail",
          city: "Delhi NCR",
          title: "B2B Product Catalog & Bulk Quotation Website",
          result: "Ranks #1 on Google for Local Industrial Queries",
          metric: "25+ B2B Wholesale Leads / Month",
          gradient: "from-cyan-500 via-blue-600 to-indigo-700",
          emoji: "⚙️",
          tags: ["Product Catalog", "Bulk RFQ System", "Local SEO"]
        },
        {
          client: "Kavya Luxury Fashion",
          category: "Fashion & E-Commerce",
          city: "Surat / Ahmedabad",
          title: "Mobile-First Ethnic Wear Store with UPI Checkout",
          result: "Direct UPI & WhatsApp Checkout Integration",
          metric: "3.8x ROAS on Instagram Ads",
          gradient: "from-rose-500 via-pink-600 to-orange-500",
          emoji: "👗",
          tags: ["UPI Payments", "Mobile-First UX", "Order Tracking"]
        }
      ]
    },
    packages: {
      tag: "Transparent Investment",
      title: "Predictable, Fixed-Price",
      titleHighlight: "Website Development Packages",
      subtitle: "Choose the package tailored to your commercial stage. 100% source code ownership with zero vendor lock-in.",
      disclaimer: "Final quotation will be confirmed based on exact page count, content readiness, and custom technical integrations.",
      items: [
        {
          name: "Starter Website",
          tier: "Local Shops & Micro-Businesses",
          price: "₹4,999",
          suffix: "One-Time Investment",
          popular: false,
          suitable: "Best for local service providers, single-location shops, and individual consultants",
          deliveryTime: "3–5 Working Days",
          features: [
            "Up to 3 High-Converting Pages (Home, About, Services/Contact)",
            "100% Mobile & Tablet Responsive Layout",
            "Direct 1-Tap WhatsApp Contact Trigger",
            "Structured Lead Capture & Contact Form",
            "Google Maps Business Profile Integration",
            "Social Media Profile Connectivity",
            "Fundamental On-Page SEO Architecture",
            "1 Comprehensive Round of Free Revisions",
            "100% Full Source Code & Domain Ownership"
          ]
        },
        {
          name: "Business Website",
          tier: "Growing & Established SMBs",
          price: "₹9,999",
          suffix: "One-Time Investment",
          popular: true,
          suitable: "Best for clinics, restaurants, coaching academies, and multi-service businesses",
          deliveryTime: "5–7 Working Days",
          features: [
            "Up to 6 Custom Designed & Coded Pages",
            "Dedicated Showcase, Portfolio & Services Grid",
            "Customer Review & Testimonial Carousel",
            "Google Search Console & Google Analytics Sync",
            "Interactive Contact & Lead Capture Workflow",
            "Core Web Vitals Speed Optimization (<1.5s)",
            "Comprehensive Local SEO & Schema Tags",
            "2 Comprehensive Rounds of Free Revisions",
            "30 Days of Dedicated Post-Launch Technical Support"
          ]
        },
        {
          name: "Custom Enterprise",
          tier: "E-Commerce & Large Organizations",
          price: "₹14,999+",
          suffix: "Custom Quote",
          popular: false,
          suitable: "Best for online retailers, real estate portals, brands, and custom web applications",
          deliveryTime: "7–14 Working Days",
          features: [
            "Up to 12+ Pages or Full E-Commerce Storefront",
            "Integrated Payment Gateway (Razorpay, PhonePe, UPI)",
            "Dynamic Product Catalog or Automated Booking System",
            "Dynamic Blog / Content Management System (CMS)",
            "Advanced Technical SEO, Open Graph & Breadcrumb Schema",
            "CRM Auto-Sync & Instant Email Inbound Notifications",
            "Custom Interactive Estimators & Multi-Step Quoting",
            "Dedicated Senior Project Manager",
            "60 Days Priority Technical Maintenance & Care"
          ]
        }
      ]
    },
    testimonials: {
      tag: "Verified Client Reviews",
      title: "Trusted by 100+ Business Owners",
      titleHighlight: "Across Every Major Indian City",
      subtitle: "Read unfiltered feedback from founders and operators who converted their websites into their primary client acquisition channels.",
      ratingText: "4.9 out of 5 based on 68+ verified reviews",
      items: [
        {
          quote: "Before ASHWeb, our electronics business had only an Instagram account. Within 4 days of launching our new website, we began receiving 4–5 qualified WhatsApp inquiries every single day from Google. Exceptional quality and professionalism.",
          author: "Rajesh Verma",
          designation: "Founder, Verma Electronics & Spares",
          city: "Delhi NCR",
          rating: 5,
          verified: "Verified Client"
        },
        {
          quote: "As a specialized doctor, I required a clean, credible booking portal. The team completed the deployment in 4 days flat. Our Google organic patient appointments doubled within the first month.",
          author: "Dr. Ananya Sen",
          designation: "Chief Consultant, Aura Dental Clinic",
          city: "Bengaluru",
          rating: 5,
          verified: "Verified Client"
        },
        {
          quote: "Our bistro's weekend table bookings increased by 180%. The digital QR menu and direct WhatsApp ordering button have streamlined our operations completely. Hands down our highest ROI investment.",
          author: "Vikramaditya Chauhan",
          designation: "Managing Director, Saffron Lounge",
          city: "Jaipur",
          rating: 5,
          verified: "Verified Client"
        },
        {
          quote: "No technical buzzwords, no server markups, and totally transparent pricing. Our academy's demo class registrations are now completely automated. Best agency experience we've had.",
          author: "Sanjay Singhania",
          designation: "Academic Director, Apex Career Classes",
          city: "Kota / Indore",
          rating: 5,
          verified: "Verified Client"
        }
      ]
    },
    process: {
      tag: "Transparent Workflow",
      title: "Our Simple, Frictionless",
      titleHighlight: "5-Step Launch Blueprint",
      subtitle: "No confusing technical jargon or endless meetings. From requirement audit to live deployment in under a week.",
      steps: [
        {
          title: "1. Free Strategy Call",
          desc: "We analyze your business model, target clientele, and recommend the highest-ROI website architecture."
        },
        {
          title: "2. Fixed Scope & Quote",
          desc: "You receive a clear scope document with transparent pricing, delivery milestones, and checklist."
        },
        {
          title: "3. Bespoke Design Approval",
          desc: "Our UI/UX team designs the mobile-first prototype incorporating your branding and content structure."
        },
        {
          title: "4. Rapid Engineering & QA",
          desc: "Developers build the clean codebase, testing responsive breakpoints, Core Web Vitals, and lead triggers."
        },
        {
          title: "5. Live Launch & Handover",
          desc: "Your website goes live on your domain with Google indexing, SSL security, and full administrative training."
        }
      ]
    },
    leadForm: {
      tag: "Start Growing Today",
      title: "Claim Your Free Website Strategy",
      titleHighlight: "& Custom Project Quotation",
      subtitle: "Fill out the 4 fields below. Our senior digital strategist will review your business and call you within 15 minutes with a custom proposal.",
      points: [
        "Direct callback within 15 minutes during working hours",
        "Free competitive audit and live demo recommendation",
        "100% transparent pricing with zero sales pressure"
      ],
      consent: "We respect your privacy. Your data is strictly protected under data security standards and never shared.",
      nameLabel: "Full Name",
      namePlaceholder: "e.g. Rahul Sharma",
      phoneLabel: "Phone / WhatsApp Number",
      phonePlaceholder: "9876543210",
      businessLabel: "Business / Brand Name",
      businessPlaceholder: "e.g. Verma Traders / Apex Clinic",
      reqLabel: "Project Type",
      reqSelect: "— Select Project Type —",
      extraLabel: "Project Details (Optional)",
      extraPlaceholder: "e.g. College ERP, features needed, budget...",
      otherSpecifyLabel: "Specify Your Project Type",
      otherSpecifyPlaceholder: "e.g. College ERP, Hospital Portal, Billing App...",
      submitBtn: "Get My Free Consultation & Quote",
      submitting: "Submitting Your Project Details...",
      successTitle: "Inquiry Received Successfully! 🎉",
      successMsg: "Thank you for reaching out. Our digital strategy team will call you at your provided number within 15 minutes.",
      urgentMsg: "Need an immediate answer? Chat directly with our lead engineer on WhatsApp:"
    },
    faq: {
      tag: "Clear Answers",
      title: "Frequently Asked",
      titleHighlight: "Questions",
      subtitle: "Transparent, honest information regarding delivery timelines, package deliverables, and ongoing support.",
      items: [
        {
          q: "How long will it take to build and launch my website?",
          a: "Standard business websites (up to 3–6 pages) are delivered and launched within 3 to 5 business days once content and basic parameters are confirmed. E-commerce portals and custom web applications typically take 7 to 14 days."
        },
        {
          q: "What is included in the ₹4,999 Starter package?",
          a: "The ₹4,999 package includes up to 3 mobile-optimized responsive pages, a 1-tap WhatsApp floating trigger, a structured contact/inquiry form, Google Maps integration, social profile linking, basic on-page SEO, and 100% source code ownership."
        },
        {
          q: "Do I need to write all the content and provide images myself?",
          a: "Not necessarily. If you have brochures or text, we will refine it. If you have no ready copy, our copywriting team will write clean, sales-focused text and source licensed high-resolution stock photography at no extra cost."
        },
        {
          q: "Are domain name and hosting included in the package?",
          a: "Depending on your selected tier, domain registration and high-speed cloud hosting can be bundled or configured directly on your existing hosting account. You retain 100% ownership of your domain in your name."
        },
        {
          q: "Will my website appear on Google local search results?",
          a: "Yes. Every website we build includes semantic HTML5 structure, schema markup, Google Maps sync, and Google Search Console indexing to optimize your ranking for local search queries."
        },
        {
          q: "Can I accept online payments via UPI, Credit Cards, and Net Banking?",
          a: "Yes. In our Business and Custom packages, we integrate verified Indian payment gateways such as Razorpay, Cashfree, and PhonePe so your customers can pay smoothly via UPI and cards."
        },
        {
          q: "What technical support is provided after launch?",
          a: "We provide 30 days of complimentary technical support for speed checks, bug fixes, and minor text/image updates. We also offer affordable annual maintenance plans for ongoing peace of mind."
        },
        {
          q: "How does the payment milestone process work?",
          a: "We operate on a transparent milestone structure: an agreed advance to begin project engineering, and the remaining balance upon your final design approval before live domain deployment."
        }
      ]
    },
    finalCta: {
      title: "Ready to Upgrade Your Business Website",
      titleHighlight: "And Multiply Inbound Leads?",
      subtitle: "Get a free technical audit, live demo walkthrough, and transparent project quote in under 15 minutes.",
      primary: "Claim Your Free Consultation",
      secondary: "Talk on WhatsApp"
    },
    footer: {
      aboutTitle: "About ASHWeb",
      brandDesc: "India's premier digital engineering and CRO agency specializing in high-converting business website design, local SEO, and custom digital portals for SMBs and startups.",
      servicesTitle: "Capabilities",
      portfolioTitle: "Case Studies",
      contactTitle: "Direct Inquiries",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      refund: "Milestone Refund Policy",
      privacyNote: "Client data is strictly protected under Indian digital privacy standards.",
      copyright: "All rights reserved. Dedicated to growing Indian businesses."
    }
  },

  hi: {
    nav: {
      services: "सर्विसेज",
      portfolio: "केस स्टडीज",
      packages: "प्राइसिंग",
      reviews: "रिव्यूज",
      process: "प्रोसेस",
      faq: "सवालों के जवाब",
      whatsapp: "WhatsApp",
      consultation: "फ्री कंसल्टेशन",
      langSwitch: "English"
    },
    hero: {
      tag: "भारत की प्रमुख बिजनेस वेबसाइट व CRO एजेंसी",
      titleLine1: "अपने बिजनेस को ऑनलाइन ग्रो करने के लिए",
      titleHighlight: "हाई-कन्वर्टिंग वेबसाइट बनवाएं",
      titleLine2: "3–5 दिन में लाइव डिलीवरी",
      valuePill: "⚡ 1.2 सेकंड में लोडिंग • 100% मोबाइल फ्रेंडली • गूगल लोकल एसईओ रेडी",
      subtitle: "गूगल सर्च और सोशल मीडिया से हर रोज नए ग्राहक पाने के लिए आधुनिक वेबसाइट बनवाएं। स्पष्ट और पारदर्शी पैकेजेस ₹4,999 से शुरू।",
      primaryCta: "फ्री कंसल्टेशन बुक करें",
      secondaryCta: "WhatsApp पर बात करें",
      supportingText: "पारदर्शी पैकेजेस ₹4,999 से शुरू • कोई छिपा चार्ज नहीं • 100% कोड ओनरशिप",
      badges: [
        "120+ सफल वेबसाइट्स लाइव",
        "4.9★ गूगल कस्टमर रिव्यूज",
        "माइलस्टोन एडवांस गारंटी",
        "30 दिन का फ्री टेक्निकल सपोर्ट"
      ]
    },
    trustStrip: {
      metrics: [
        { value: "120+", label: "सक्सेसफुल वेबसाइट्स लाइव" },
        { value: "4.9★", label: "गूगल कस्टमर रिव्यूज" },
        { value: "3–5 दिन", label: "गारंटीड डिलीवरी टारगेट" },
        { value: "₹4,999", label: "शुरुआती पारदर्शी कीमत" }
      ],
      logosTitle: "भारत के 50+ सफल बिजनेसेस व स्टार्टअप्स का अटूट भरोसा",
      logos: [
        { name: "वर्मा इलेक्ट्रिकल्स", city: "दिल्ली एनसीआर", type: "होलसेल व रिटेल" },
        { name: "ऑरा डेंटल केयर", city: "बेंगलुरु", type: "डेंटल व क्लिनिक" },
        { name: "रॉयल स्पाइसेस लाउंज", city: "जयपुर", type: "रेस्टोरेंट व लाउंज" },
        { name: "स्काईलाइन रियल्टी", city: "मुंबई", type: "रियल एस्टेट पोर्टल" },
        { name: "अपेक्स करियर इंस्टीट्यूट", city: "कोटा", type: "एजुकेशन एकेडमी" },
        { name: "जेनिथ लीगल पार्टनर्स", city: "चंडीगढ़", type: "सीए व लीगल फर्म" }
      ]
    },
    beforeAfter: {
      tag: "बिजनेस में सीधा अंतर",
      title: "नई प्रोफेशनल वेबसाइट बनवाने से",
      titleHighlight: "रेवेन्यू में क्या अंतर आता है?",
      subtitle: "देखें पुरानी धीमी वेबसाइट या सिर्फ इंस्टाग्राम पर निर्भर रहने और एक आधुनिक हाई-कन्वर्टिंग वेबसाइट में क्या फर्क होता है।",
      before: {
        badge: "❌ पुरानी धीमी वेबसाइट / सिर्फ सोशल मीडिया",
        points: [
          "खुलने में 6-8 सेकंड लगते हैं — 53% से ज्यादा ग्राहक तुरंत वापस चले जाते हैं",
          "मोबाइल फोन पर सही नहीं खुलती — छोटे बटन और कटती हुई तस्वीरें",
          "गूगल सर्च में नाम नहीं आता — सारे ग्राहक कॉम्पिटिटर्स के पास जाते हैं",
          "डायरेक्ट WhatsApp बटन नहीं — ग्राहक बिना संपर्क किए वेबसाइट छोड़ देता है",
          "बिजनेस छोटा लगता है — बड़े क्लाइंट्स भरोसा नहीं करते"
        ]
      },
      after: {
        badge: "✅ आधुनिक हाई-परफॉर्मेंस ASHWeb पोर्टल",
        points: [
          "1.5 सेकंड से कम में सुपर-फास्ट लोडिंग — गूगल कोर वेब वाइटल्स रेडी",
          "100% मोबाइल-फ्रेंडली — एक हाथ से आसानी से यूज करने वाले बड़े बटन्स",
          "लोकल एसईओ सेटअप — गूगल पर लोकल सर्च में आपकी दुकान/बिजनेस ऊपर आए",
          "1-टैप फ्लोटिंग WhatsApp बटन — ग्राहक सीधे आपके नंबर पर इन्क्वायरी भेजे",
          "प्रीमियम प्रोफेशनल लुक — ग्राहकों का भरोसा तुरंत जीतें और ज्यादा आर्डर क्लोज करें"
        ]
      }
    },
    problem: {
      tag: "बिजनेस की असल रुकावट",
      title: "सिर्फ WhatsApp और Instagram पर निर्भर रहना",
      titleHighlight: "बिजनेस ग्रोथ के लिए रिस्क क्यों है?",
      subtitle: "आज 82% से अधिक ग्राहक खरीदारी करने से पहले गूगल पर सर्च करते हैं। प्रोफेशनल वेबसाइट न होने पर आप हर रोज नए ग्राहकों को कॉम्पिटिटर्स के हाथों गंवा रहे हैं।",
      items: [
        {
          icon: "Search",
          title: "गूगल सर्च में आपका नाम न आना",
          desc: "जब कोई ग्राहक आपके शहर में आपकी सर्विस ढूंढता है, तो आपकी जगह कॉम्पीटिटर की वेबसाइट पहले दिखती है।"
        },
        {
          icon: "ShieldAlert",
          title: "ब्रांड क्रेडिबिलिटी और ट्रस्ट की कमी",
          desc: "बड़े और हाई-बजट ग्राहक केवल सोशल मीडिया पेज देखकर भरोसा नहीं करते। प्रोफेशनल वेबसाइट ट्रस्ट बनाती है।"
        },
        {
          icon: "Clock",
          title: "बार-बार वही बातें समझाने में समय बर्बाद",
          desc: "हर नए ग्राहक को WhatsApp पर अलग से रेट लिस्ट, फोटो और सर्विसेज भेजना रोज का कीमती समय खराब करता है।"
        },
        {
          icon: "MessageSquare",
          title: "प्लेटफॉर्म पर निर्भरता का खतरा",
          desc: "Instagram या WhatsApp के एल्गोरिदम बदलने या अकाउंट रिस्ट्रिक्ट होने पर आपका बिजनेस रुक सकता है।"
        },
        {
          icon: "TrendingDown",
          title: "कॉम्पिटिटर्स द्वारा ग्राहक ले जाना",
          desc: "जिन बिजनेसेस के पास आधुनिक वेबसाइट होती है, ग्राहक उन्हें ज्यादा प्रोफेशनल मानकर तुरंत ऑर्डर देते हैं।"
        },
        {
          icon: "Frown",
          title: "इन्क्वायरी का रिकॉर्ड न रहना",
          desc: "WhatsApp चैट्स में पुरानी लीड्स खो जाती हैं और समय पर फॉलो-अप न होने से ऑर्डर्स हाथ से निकल जाते हैं।"
        }
      ]
    },
    solution: {
      tag: "हमारा समाधान",
      title: "फुल-स्टैक बिजनेस वेबसाइट डिजाइन",
      titleHighlight: "जो सेल्स और इन्क्वायरी बढ़ाए",
      subtitle: "हम सिर्फ कोडिंग नहीं करते, बल्कि आपके बिजनेस के लिए एक आटोमैटिक सेल्स मशीन तैयार करते हैं जो नियमित ग्राहक ला कर दे।",
      items: [
        {
          icon: "Palette",
          title: "क्लीन व प्रोफेशनल डिजाइन",
          desc: "आपके बिजनेस ब्रांड के अनुकूल आधुनिक और आकर्षक लुक जो पहली नजर में ग्राहकों को प्रभावित करे।"
        },
        {
          icon: "Smartphone",
          title: "100% मोबाइल रिस्पॉन्सिव",
          desc: "स्मार्टफोन, टैबलेट और कंप्यूटर — हर डिवाइस पर मक्खन जैसी तेज और साफ खुलने वाली वेबसाइट।"
        },
        {
          icon: "MessageCircle",
          title: "1-टैप WhatsApp इन्क्वायरी",
          desc: "वेबसाइट पर फ्लोटिंग और डायरेक्ट WhatsApp बटन जिससे ग्राहक सीधे आपके नंबर पर चैट शुरू कर सकें।"
        },
        {
          icon: "FileText",
          title: "छोटा व आसान लीड फॉर्म",
          desc: "सिर्फ 4 जरूरी फील्ड्स जिससे ज्यादा से ज्यादा ग्राहक आसानी से इन्क्वायरी सबमिट कर सकें।"
        },
        {
          icon: "Search",
          title: "गूगल सर्च रेडी (SEO Setup)",
          desc: "गूगल पर दिखने के लिए जरूरी टेक्निकल स्ट्रक्चर, साइटमैप और सर्च कंसोल सेटअप।"
        },
        {
          icon: "Zap",
          title: "3–5 दिन में फास्ट डिलीवरी",
          desc: "सिंपल बिजनेस वेबसाइट्स को बिना देरी 3 से 5 वर्किंग दिनों में तैयार करके लाइव करना।"
        }
      ]
    },
    services: {
      tag: "हमारी सर्विसेज",
      title: "भारत में हमारे द्वारा दी जाने वाली",
      titleHighlight: "प्रोफेशनल वेबसाइट सर्विसेज",
      subtitle: "सिंगल पेज लैंडिंग पेज से लेकर कम्पलीट ई-कॉमर्स स्टोर तक — आपकी जरूरत के हिसाब से सही समाधान।",
      items: [
        "स्मॉल बिजनेस वेबसाइट डिजाइन",
        "लोकल सर्विस कंपनी वेबसाइट",
        "हाई-कन्वर्टिंग लैंडिंग पेज",
        "ई-कॉमर्स व ऑनलाइन स्टोर",
        "रेस्टोरेंट व कैफे डिजिटल मेनू",
        "रियल एस्टेट प्रॉपर्टी पोर्टल",
        "डॉक्टर व क्लिनिक वेबसाइट",
        "कोचिंग व एजुकेशन वेबसाइट",
        "सीए व लीगल कंसल्टेंसी पोर्टल",
        "पुरानी वेबसाइट का रीडिजाइन",
        "वेबसाइट स्पीड व मेंटेनेंस",
        "Google और Meta Ads लैंडिंग पेज"
      ]
    },
    portfolio: {
      tag: "सफल केस स्टडीज",
      title: "हमारे सफल प्रोजेक्ट्स और",
      titleHighlight: "क्लाइंट केस स्टडीज",
      subtitle: "देखें कैसे हमारी वेबसाइट्स ने अलग-अलग भारतीय शहरों में बिजनेसेस की इन्क्वायरी बढ़ाई।",
      items: [
        {
          client: "रॉयल स्पाइसेस लाउंज",
          category: "रेस्टोरेंट व कैफे",
          city: "जयपुर, राजस्थान",
          title: "डिजिटल क्यूआर मेनू व टेबल रिजर्वेशन पोर्टल",
          result: "30 दिनों में ऑनलाइन टेबल बुकिंग में +180% बढ़ोतरी",
          metric: "45+ डेली डायरेक्ट इन्क्वायरी",
          gradient: "from-orange-500 via-amber-500 to-red-500",
          emoji: "🍽️",
          tags: ["ऑनलाइन मेनू", "WhatsApp बुकिंग", "गूगल मैप्स"]
        },
        {
          client: "स्काईलाइन रियल्टी ग्रुप",
          category: "रियल एस्टेट",
          city: "मुंबई, महाराष्ट्र",
          title: "प्रीमियम प्रॉपर्टी व साइट विजिट बुकिंग पोर्टल",
          result: "Meta Ads पर लीड कन्वर्जन 3.2x बढ़ा",
          metric: "₹1.4 करोड़ की प्रॉपर्टी डील क्लोजिंग में मदद",
          gradient: "from-blue-600 via-indigo-600 to-slate-800",
          emoji: "🏢",
          tags: ["प्रॉपर्टी फिल्टर", "साइट विजिट लीड्स", "फास्ट लोड"]
        },
        {
          client: "ऑरा डेंटल व कॉस्मेटिक क्लिनिक",
          category: "हेल्थकेयर व क्लिनिक",
          city: "बेंगलुरु, कर्नाटक",
          title: "मरीज अपॉइंटमेंट व डॉक्टर प्रोफाइल वेबसाइट",
          result: "गूगल लोकल सर्च से अपॉइंटमेंट्स में +240% ग्रोथ",
          metric: "60+ मासिक पेशेंट अपॉइंटमेंट्स",
          gradient: "from-emerald-500 via-teal-600 to-cyan-600",
          emoji: "🩺",
          tags: ["डॉक्टर प्रोफाइल", "अपॉइंटमेंट फॉर्म", "एसईओ रेडी"]
        },
        {
          client: "अपेक्स आईआईटी-जेईई एकेडमी",
          category: "एजुकेशन व कोचिंग",
          city: "कोटा / दिल्ली",
          title: "कोर्स कैटलॉग व डेमो क्लास रजिस्ट्रेशन पोर्टल",
          result: "पहले महीने में 350+ डेमो क्लास रजिस्ट्रेशन",
          metric: "मैन्युअल कॉलिंग का समय 95% घटा",
          gradient: "from-purple-600 via-indigo-600 to-pink-600",
          emoji: "🎓",
          tags: ["डेमो क्लास फॉर्म", "सिलेबस डाउनलोड", "टॉपर गैलरी"]
        },
        {
          client: "वर्मा इलेक्ट्रिकल्स व मोटर्स",
          category: "मैन्युफैक्चरिंग व होलसेल",
          city: "दिल्ली एनसीआर",
          title: "B2B प्रोडक्ट कैटलॉग व बल्क इन्क्वायरी वेबसाइट",
          result: "लोकल इंडस्ट्रियल सर्च में गूगल पर #1 रैंक",
          metric: "25+ B2B होलसेल लीड्स प्रति माह",
          gradient: "from-cyan-500 via-blue-600 to-indigo-700",
          emoji: "⚙️",
          tags: ["प्रोडक्ट कैटलॉग", "बल्क कोटेशन", "लोकल एसईओ"]
        },
        {
          client: "काव्या लक्जरी फैशन",
          category: "फैशन व ई-कॉमर्स",
          city: "सूरत / अहमदाबाद",
          title: "मोबाइल-फर्स्ट एथनिक वियर ऑनलाइन स्टोर",
          result: "डायरेक्ट UPI और WhatsApp चेकआउट इंटीग्रेशन",
          metric: "Instagram Ads पर 3.8x ROAS",
          gradient: "from-rose-500 via-pink-600 to-orange-500",
          emoji: "👗",
          tags: ["UPI पेमेंट", "मोबाइल-फर्स्ट", "ऑर्डर ट्रैकिंग"]
        }
      ]
    },
    packages: {
      tag: "फिक्स प्राइसिंग",
      title: "पारदर्शी और फिक्स",
      titleHighlight: "वेबसाइट प्राइसिंग पैकेजेस",
      subtitle: "अपने बिजनेस के हिसाब से सही पैकेज चुनें। कोई छिपा हुआ चार्ज नहीं, 100% वेबसाइट ओनरशिप।",
      disclaimer: "अंतिम कोटेशन आपके कुल पेजों, कंटेंट और विशेष फीचर्स की आवश्यकता के अनुसार कन्फर्म किया जाएगा।",
      items: [
        {
          name: "बेसिक वेबसाइट",
          tier: "स्टार्टर / लोकल शॉप",
          price: "₹4,999",
          suffix: "वन-टाइम",
          popular: false,
          suitable: "छोटे व्यापारियों, दुकानों और इंडिविजुअल सर्विस प्रोवाइडर्स के लिए",
          deliveryTime: "3–5 वर्किंग डेज",
          features: [
            "3 पेजों तक की क्लीन वेबसाइट",
            "मोबाइल व टैबलेट फ्रेंडली डिजाइन",
            "1-टैप WhatsApp चैट बटन",
            "कस्टमर लीड इन्क्वायरी फॉर्म",
            "गूगल मैप्स लोकेशन इंटीग्रेशन",
            "सोशल मीडिया प्रोफाइल्स लिंकिंग",
            "बेसिक गूगल सर्च (SEO) सेटअप",
            "1 राउंड फ्री रिवीजन",
            "100% कोड व डोमेन ओनरशिप"
          ]
        },
        {
          name: "स्टैंडर्ड वेबसाइट",
          tier: "बढ़ते बिजनेस के लिए",
          price: "₹9,999",
          suffix: "वन-टाइम",
          popular: true,
          suitable: "बढ़ते बिजनेस, क्लिनिक्स, कोचिंग सेंटर्स और रेस्टोरेंट्स के लिए बेस्ट",
          deliveryTime: "5–7 वर्किंग डेज",
          features: [
            "6 पेजों तक कस्टम डिजाइन वेबसाइट",
            "डेडिकेटेड सर्विसेज व गैलरी सेक्शन",
            "कस्टमर रिव्यूज व टेस्टिमोनियल्स",
            "गूगल एनालिटिक्स व सर्च कंसोल सिंक",
            "स्मार्ट कस्टमर इन्क्वायरी फॉर्म",
            "सुपर-फास्ट लोडिंग स्पीड सेटअप",
            "कम्प्लीट लोकल एसईओ व मेटा टैग्स",
            "2 राउंड्स फ्री रिवीजन्स",
            "डिलीवरी बाद 30 दिन का फ्री सपोर्ट"
          ]
        },
        {
          name: "प्रीमियम वेबसाइट",
          tier: "एडवांस / ई-कॉमर्स",
          price: "₹14,999+",
          suffix: "कस्टम कोटेशन",
          popular: false,
          suitable: "ऑनलाइन स्टोर्स, ब्रांड्स, रियल एस्टेट पोर्टल्स और बड़ी कंपनियों के लिए",
          deliveryTime: "7–14 वर्किंग डेज",
          features: [
            "12+ पेज या फुल ई-कॉमर्स स्टोर",
            "ऑनलाइन पेमेंट गेटवे (Razorpay/UPI)",
            "प्रोडक्ट कैटलॉग या ऑनलाइन बुकिंग",
            "डायनामिक ब्लॉग / CMS सिस्टम",
            "एडवांस टेक्निकल एसईओ व स्कीमा",
            "CRM लीड ऑटो-सिंक व ईमेल अलर्ट",
            "कस्टम कैलकुलेटर या विशेष फॉर्म्स",
            "डेडिकेटेड प्रोजेक्ट मैनेजर",
            "60 दिन की प्राथमिकता टेक्निकल सपोर्ट"
          ]
        }
      ]
    },
    testimonials: {
      tag: "सच्चे अनुभव",
      title: "भारत भर के 100+ बिजनेस ओनर्स",
      titleHighlight: "का भरोसेमंद साथी",
      subtitle: "सच्चे ग्राहकों के अनुभव पढ़ें जिन्होंने अपनी वेबसाइट से नए ऑर्डर्स और ग्राहकों में वृद्धि की।",
      ratingText: "68+ गूगल रिव्यूज के आधार पर 4.9/5 स्टार रेटिंग",
      items: [
        {
          quote: "हमारी इलेक्ट्रॉनिक्स शॉप का पहले केवल इंस्टाग्राम पेज था। ASHWeb से वेबसाइट बनवाने के बाद लोकल गूगल सर्च से रोजाना 4-5 डायरेक्ट कॉल्स आते हैं। सिर्फ 4 दिन में वेबसाइट लाइव हो गई थी!",
          author: "राजेश वर्मा",
          designation: "ओनर, वर्मा इलेक्ट्रॉनिक्स",
          city: "दिल्ली एनसीआर",
          rating: 5,
          verified: "सत्यापित ग्राहक"
        },
        {
          quote: "एक डॉक्टर के रूप में मुझे साफ-सुथरी और अपॉइंटमेंट वाली वेबसाइट चाहिए थी। टीम ने 4 दिन में शानदार काम किया। गूगल सर्च से पेशेंट्स की संख्या दोगुनी हो गई है।",
          author: "डॉ. अनन्या सेन",
          designation: "चीफ कंसल्टेंट, ऑरा डेंटल क्लिनिक",
          city: "बेंगलुरु",
          rating: 5,
          verified: "सत्यापित ग्राहक"
        },
        {
          quote: "हमारे रेस्टोरेंट की टेबल बुकिंग और पार्टी ऑर्डर्स में 180% बढ़ोतरी हुई। डिजिटल मेनू और 1-क्लिक WhatsApp बटन ग्राहकों को बहुत पसंद आता है। बेहतरीन सर्विस!",
          author: "विक्रमादित्य चौहान",
          designation: "फाउंडर, रॉयल स्पाइसेस लाउंज",
          city: "जयपुर",
          rating: 5,
          verified: "सत्यापित ग्राहक"
        },
        {
          quote: "साफ कोडिंग, बिना किसी फालतू तकनीकी उलझन के फिक्स बजट में काम। कोई महंगा सर्वर थोपने की कोशिश नहीं की। हमारे कोचिंग के डेमो एडमिशन्स अब पूरी तरह ऑटोमेटेड हैं।",
          author: "संजय सिंघानिया",
          designation: "डायरेक्टर, अपेक्स करियर क्लासेज",
          city: "कोटा / इंदौर",
          rating: 5,
          verified: "सत्यापित ग्राहक"
        }
      ]
    },
    process: {
      tag: "सरल प्रोसेस",
      title: "वेबसाइट बनवाने का पारदर्शी",
      titleHighlight: "5-स्टेप प्रोसेस",
      subtitle: "कोई तकनीकी उलझन या अंतहीन मीटिंग्स नहीं। आइडिया से लेकर लाइव वेबसाइट तक सिर्फ एक हफ्ते में।",
      steps: [
        {
          title: "1. फ्री कंसल्टेशन कॉल",
          desc: "हम आपके बिजनेस और ग्राहकों को समझकर सबसे सही और बजट-फ्रेंडली पैकेज सजेस्ट करते हैं।"
        },
        {
          title: "2. फिक्स स्कोप व कोटेशन",
          desc: "आपको क्लियर स्कोप डॉक्यूमेंट, डिलीवरी की तारीख और पक्की कीमत पहले ही बता दी जाती है।"
        },
        {
          title: "3. डिजाइन व लेआउट अप्रूवल",
          desc: "हम आपके लोगो और ब्रांड कलर्स के अनुसार मोबाइल-फ्रेंडली डिजाइन बनाकर आपको दिखाते हैं।"
        },
        {
          title: "4. फास्ट डेवलपमेंट व टेस्टिंग",
          desc: "डेवलपर्स वेबसाइट की स्पीड, मोबाइल रिस्पॉन्सिवनेस, WhatsApp और फॉर्म्स की टेस्टिंग करते हैं।"
        },
        {
          title: "5. फाइनल लॉन्च व हैंडओवर",
          desc: "आपके डोमेन पर वेबसाइट लाइव की जाती है, गूगल पर इंडेक्स होती है और आपको पूरा एक्सेस दिया जाता है।"
        }
      ]
    },
    leadForm: {
      tag: "आज ही शुरू करें",
      title: "फ्री वेबसाइट कंसल्टेशन",
      titleHighlight: "और कोटेशन बुक करें",
      subtitle: "अपनी डिटेल्स शेयर करें। हमारे सीनियर वेब कंसल्टेंट 15 मिनट के अंदर आपसे संपर्क करके बेस्ट प्लान बताएंगे।",
      points: [
        "15 मिनट के अंदर तुरंत कॉल",
        "फ्री रिक्वायरमेंट डिस्कशन व लाइव डेमो",
        "100% पारदर्शी प्राइसिंग — कोई छिपा चार्ज नहीं"
      ],
      consent: "हम आपकी प्राइवेसी का पूरा सम्मान करते हैं। डेटा किसी तीसरे पक्ष से साझा नहीं किया जाता।",
      nameLabel: "पूरा नाम",
      namePlaceholder: "अपना पूरा नाम लिखें",
      phoneLabel: "मोबाइल / WhatsApp नंबर",
      phonePlaceholder: "9876543210",
      businessLabel: "बिजनेस या दुकान का नाम",
      businessPlaceholder: "उदा. वर्मा ट्रेडर्स / ऑरा क्लिनिक",
      reqLabel: "किस टाइप का प्रोजेक्ट बनवाना है",
      reqSelect: "— प्रोजेक्ट टाइप चुनें —",
      extraLabel: "प्रोजेक्ट की अधिक जानकारी (वैकल्पिक)",
      extraPlaceholder: "उदा. कॉलेज ERP, जरूरी फीचर्स, बजट...",
      otherSpecifyLabel: "अपना प्रोजेक्ट टाइप लिखें",
      otherSpecifyPlaceholder: "उदा. कॉलेज ERP, हॉस्पिटल पोर्टल, बिलिंग ऐप...",
      submitBtn: "फ्री कंसल्टेशन व कोटेशन पाएं",
      submitting: "इन्क्वायरी सबमिट हो रही है...",
      successTitle: "आपकी इन्क्वायरी प्राप्त हो गई! 🎉",
      successMsg: "धन्यवाद! हमारे डिजिटल कंसल्टेंट अगले 15 मिनट में आपके नंबर पर कॉल करेंगे।",
      urgentMsg: "तुरंत बात करने के लिए नीचे WhatsApp बटन पर क्लिक करें:"
    },
    faq: {
      tag: "स्पष्ट जानकारी",
      title: "अक्सर पूछे जाने वाले",
      titleHighlight: "जरूरी सवाल (FAQ)",
      subtitle: "वेबसाइट बनवाने, डिलीवरी टाइमलाइन और सपोर्ट से जुड़े आपके सवालों के साफ उत्तर।",
      items: [
        {
          q: "वेबसाइट बनने में कितना समय लगेगा?",
          a: "सिंपल बिजनेस वेबसाइट (3 से 6 पेज) को कंटेंट फाइनल होने के 3 से 5 वर्किंग दिनों में तैयार कर दिया जाता है। ई-कॉमर्स या कस्टम पोर्टल्स में 7 से 14 दिन लगते हैं।"
        },
        {
          q: "₹4,999 के बेसिक पैकेज में क्या-क्या मिलेगा?",
          a: "₹4,999 के पैकेज में 3 मोबाइल-फ्रेंडली पेज, डायरेक्ट WhatsApp चैट बटन, लीड इन्क्वायरी फॉर्म, गूगल मैप्स, सोशल मीडिया लिंक, बेसिक गूगल एसईओ और 100% कोड ओनरशिप शामिल है।"
        },
        {
          q: "क्या कंटेंट और फोटो हमें खुद देने होंगे?",
          a: "अगर आपके पास ब्रोशर या फोटो हैं तो आप दे सकते हैं। यदि आपके पास तैयार कंटेंट नहीं है, तो हमारी टीम प्रोफेशनल टेक्स्ट और लाइसेंस वाली तस्वीरें खुद शामिल करती है।"
        },
        {
          q: "क्या डोमेन और होस्टिंग इसमें शामिल है?",
          a: "पैकेज के अनुसार डोमेन और फास्ट क्लाउड होस्टिंग शामिल की जा सकती है। डोमेन का 100% मालिकाना हक हमेशा आपके नाम पर ही रहता है।"
        },
        {
          q: "क्या यह वेबसाइट गूगल सर्च में दिखेगी?",
          a: "हाँ, बिल्कुल! हर वेबसाइट में मेटा टैग्स, साइटमैप, गूगल मैप्स और सर्च कंसोल सेटअप शामिल होता है ताकि लोकल ग्राहक आपको आसानी से ढूंढ सकें।"
        },
        {
          q: "क्या ऑनलाइन पेमेंट और UPI का ऑप्शन जुड़ सकता है?",
          a: "हाँ, स्टैंडर्ड और प्रीमियम पैकेजेस में Razorpay, PhonePe और UPI गेटवे जोड़ा जाता है ताकि ग्राहक बिना किसी झंझट सीधे ऑनलाइन पेमेंट कर सकें।"
        },
        {
          q: "वेबसाइट लाइव होने के बाद क्या सपोर्ट मिलेगा?",
          a: "वेबसाइट लाइव होने के बाद 30 दिन का फ्री टेक्निकल सपोर्ट दिया जाता है। इसके अलावा किफायती एनुअल मेंटेनेंस प्लान्स भी उपलब्ध हैं।"
        },
        {
          q: "पेमेंट का क्या प्रोसेस रहता है?",
          a: "प्रोजेक्ट शुरू करने के लिए सहमति के अनुसार छोटा एडवांस लिया जाता है, और काम पूरा होने व आपकी संतुष्टि के बाद बाकी पेमेंट ली जाती है।"
        }
      ]
    },
    finalCta: {
      title: "क्या आप अपने बिजनेस की",
      titleHighlight: "वेबसाइट आज शुरू करने के लिए तैयार हैं?",
      subtitle: "फ्री रिक्वायरमेंट ऑडिट, लाइव सैंपल और फिक्स कोटेशन 15 मिनट के अंदर पाएं।",
      primary: "फ्री कंसल्टेशन लें",
      secondary: "WhatsApp पर बात करें"
    },
    footer: {
      aboutTitle: "ASHWeb के बारे में",
      brandDesc: "भारत की प्रमुख वेबसाइट डेवलपमेंट एजेंसी जो लोकल बिजनेसेस के लिए आधुनिक, हाई-कन्वर्टिंग और एसईओ-फ्रेंडली वेबसाइट्स बनाती है।",
      servicesTitle: "प्रमुख सर्विसेज",
      portfolioTitle: "पोर्टफोलियो श्रेणियां",
      contactTitle: "संपर्क व ऑफिस",
      privacy: "प्राइवेसी पॉलिसी (Privacy)",
      terms: "नियम व शर्तें (Terms)",
      refund: "रिफंड व कैंसिलेशन पॉलिसी",
      privacyNote: "ग्राहकों का डेटा पूर्णतः गोपनीय रखा जाता है और किसी तीसरे पक्ष से साझा नहीं किया जाता।",
      copyright: "सर्वाधिकार सुरक्षित। भारतीय बिजनेसेस को समर्पित।"
    }
  }
};

export const projectTypeOptions = {
  en: [
    "Business / Corporate Website",
    "E-Commerce / Online Store",
    "Web App / CRM / ERP / SaaS Portal",
    "College / School / Coaching ERP",
    "Mobile App (Android / iOS)",
    "Portfolio / Ad Landing Page",
    "Website Redesign & Maintenance",
    "SEO & Digital Marketing Setup"
  ],
  hi: [
    "बिजनेस / कंपनी वेबसाइट",
    "ई-कॉमर्स / ऑनलाइन स्टोर",
    "वेब ऐप / CRM / ERP / SaaS पोर्टल",
    "कॉलेज / स्कूल / कोचिंग ERP सिस्टम",
    "मोबाइल ऐप (Android / iOS)",
    "पोर्टफोलियो / एड लैंडिंग पेज",
    "पुरानी वेबसाइट रीडिजाइन व मेंटेनेंस",
    "SEO व डिजिटल मार्केटिंग सेटअप"
  ]
};

export const requirements = {
  en: [
    "Small Business Website (₹4,999+)",
    "Growth Business Website (₹9,999+)",
    "E-Commerce / Online Store (₹14,999+)",
    "High-Converting Ad Landing Page",
    "Old Website Redesign & Revamp",
    "Need Guidance & Custom Strategy"
  ],
  hi: [
    "स्मॉल बिजनेस वेबसाइट (₹4,999 से शुरू)",
    "ग्रोथ बिजनेस वेबसाइट (₹9,999 से शुरू)",
    "ई-कॉमर्स / ऑनलाइन स्टोर (₹14,999+)",
    "विज्ञापनों के लिए लैंडिंग पेज",
    "पुरानी वेबसाइट का रीडिजाइन",
    "सलाह व कस्टम रणनीति चाहिए"
  ]
};
