export const CONTACT = {
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "contact@ashwebsite.com",
  instagram: "https://instagram.com",
  linkedin: "https://linkedin.com",
  whatsappMessageEn: "Hello ASHWeb! I want to build a website, mobile app, or custom software. Please share details.",
  whatsappMessageHi: "Namaste ASHWeb! Mujhe website, mobile app ya custom software banwana hai. Kripya details share karein."
};

export const buildWhatsAppUrl = (lang = "en", extra = "", whatsappOverride = "") => {
  const baseMsg = lang === "hi" ? CONTACT.whatsappMessageHi : CONTACT.whatsappMessageEn;
  const text = encodeURIComponent(baseMsg + (extra ? " " + extra : ""));
  const targetNumber = String(whatsappOverride || CONTACT.whatsapp).replace(/[^\d]/g, '') || CONTACT.whatsapp;
  return `https://wa.me/${targetNumber}?text=${text}`;
};

export const translations = {
  en: {
    nav: {
      services: "Services",
      portfolio: "Projects",
      packages: "Plans",
      reviews: "Why Us",
      process: "How It Works",
      faq: "FAQ",
      whatsapp: "WhatsApp",
      consultation: "Start Project",
      langSwitch: "हिन्दी"
    },
    hero: {
      tag: "IT Services & Software Solutions",
      titleLine1: "We Build",
      titleHighlight: "Websites, Apps &",
      titleLine2: "Custom Software.",
      valuePill: "Websites • Mobile Apps • Business Software • Tech Support",
      subtitle: "We provide IT services only—helping you build fast websites, mobile apps, CRM/ERP software, and custom digital tools that are simple and reliable.",
      primaryCta: "Start Your Project",
      secondaryCta: "See Our Services",
      whatsappCta: "Chat on WhatsApp",
      supportingText: "Clear plans • Easy to use • Full technical support",
      badges: [
        "IT & Software Services Only",
        "Websites, Apps & Custom Tools",
        "Clean & Mobile-Friendly Design",
        "Ongoing Updates & Support"
      ],
      panelTitle: "ashweb / it-services",
      panelBadge: "IT Services",
      panelMainLabel: "What We Build",
      panelMainTitle: "Websites, Apps & Software",
      panelMainSub: "Websites • Mobile Apps • CRM & ERP • Tech Support",
      panelCards: [
        { label: "Websites & Portals", desc: "Fast, mobile-friendly business websites" },
        { label: "Business Software", desc: "Easy CRM, ERP & team dashboards" },
        { label: "Apps & Cloud", desc: "Mobile apps, APIs & hosting setup" }
      ],
      floatCards: [],
      bottomHighlights: [
        { value: "IT Services", label: "Websites, Apps & Software" },
        { value: "Custom Built", label: "Made For Your Business" },
        { value: "Full Support", label: "Setup, Updates & Care" }
      ]
    },
    trustStrip: {
      notice: "We offer dedicated IT services only—building reliable websites, mobile apps, and custom software for growing businesses.",
      pillars: [
        { value: "Web & Apps", label: "Websites & Mobile Apps" },
        { value: "CRM & ERP", label: "Easy Business Software" },
        { value: "Cloud & APIs", label: "Fast Hosting & Connections" },
        { value: "Tech Support", label: "Updates, Fixes & Care" }
      ],
      logosTitle: "What We Work On",
      logos: [
        { name: "Websites", city: "Web", type: "Fast & Mobile Ready" },
        { name: "Mobile Apps", city: "Apps", type: "Android & iOS" },
        { name: "CRM & ERP", city: "Software", type: "Daily Work Tools" },
        { name: "Online Stores", city: "Shopping", type: "Easy UPI Checkout" },
        { name: "Cloud Hosting", city: "Servers", type: "Safe & Reliable" },
        { name: "Tech Support", city: "Care", type: "Updates & Fixes" }
      ]
    },
    beforeAfter: {
      tag: "Clear Difference",
      title: "Why Good Software",
      titleHighlight: "Makes Work Easy",
      subtitle: "See how organized websites and software save time compared to messy manual work.",
      recommendedBadge: "Better Way",
      ctaText: "Talk to our team about building a simple system for your work",
      before: {
        badge: "Manual & Scattered Work",
        points: [
          "Data spread across random files and chats",
          "Slow websites that don't open properly on phones",
          "No clear way to track leads, orders, or tasks",
          "Hard to manage team permissions and records",
          "No tech support when something stops working"
        ]
      },
      after: {
        badge: "Clean ASHWeb IT Setup",
        points: [
          "All leads, tasks, and records in one clean place",
          "Fast websites and apps made for phones and desktops",
          "Simple login with proper team access controls",
          "Reliable hosting and smooth daily performance",
          "Friendly support for updates and fixes anytime"
        ]
      }
    },
    problem: {
      tag: "Common Problems",
      title: "Tech Problems",
      titleHighlight: "We Help You Solve",
      subtitle: "Growing teams need simple, reliable websites and software—not confusing tools.",
      items: [
        {
          icon: "Search",
          title: "Slow or Old Websites",
          desc: "Websites that take too long to open or look broken on mobile phones."
        },
        {
          icon: "ShieldAlert",
          title: "Unsafe Data & Access",
          desc: "Tools without proper login security or separate team access levels."
        },
        {
          icon: "Clock",
          title: "Too Much Manual Work",
          desc: "Tracking leads, tasks, and customer details by hand wastes hours every day."
        },
        {
          icon: "MessageSquare",
          title: "Disconnected Apps",
          desc: "Your website, WhatsApp, and CRM don't talk to each other automatically."
        },
        {
          icon: "TrendingDown",
          title: "Tools That Can't Grow",
          desc: "Basic setups that break when your team, products, or customers increase."
        },
        {
          icon: "Frown",
          title: "No Ongoing Support",
          desc: "Nobody available to fix bugs, update content, or keep servers running smoothly."
        }
      ]
    },
    solution: {
      tag: "Our Approach",
      title: "Simple & Reliable",
      titleHighlight: "IT Solutions",
      subtitle: "We build clean websites, mobile apps, and custom software that are easy for your team and customers to use.",
      items: [
        {
          icon: "Palette",
          title: "Clean, Modern Design",
          desc: "Good-looking, easy-to-read layouts built for your brand."
        },
        {
          icon: "Smartphone",
          title: "Works on Every Screen",
          desc: "Smooth experience on mobile phones, tablets, and laptops."
        },
        {
          icon: "MessageCircle",
          title: "WhatsApp & API Links",
          desc: "Connect your website directly to WhatsApp, forms, and payment tools."
        },
        {
          icon: "FileText",
          title: "Custom CRM & ERP",
          desc: "Manage leads, tasks, staff records, and reports in one dashboard."
        },
        {
          icon: "Search",
          title: "Safe Database Setup",
          desc: "Your data stays organized, backed up, and easy to search."
        },
        {
          icon: "Zap",
          title: "Launch & Ongoing Care",
          desc: "We test everything, launch it live, and support you afterward."
        }
      ]
    },
    services: {
      tag: "Our Services",
      title: "Simple, Reliable",
      titleHighlight: "IT Services For You",
      subtitle: "Everything you need to build, launch, and run your website, mobile app, or business software.",
      items: [
        "Business Website Design",
        "Web Apps & Custom Portals",
        "Mobile Apps (Android & iOS)",
        "CRM & Customer Management",
        "School, College & Office ERP",
        "E-Commerce & Online Stores",
        "Online Payment Setup (UPI & Cards)",
        "WhatsApp & API Connections",
        "Cloud Hosting & Server Setup",
        "Website Speed & SEO Setup",
        "Software Testing & Bug Fixes",
        "Website Redesign & Updates",
        "Database Setup & Backups",
        "Admin Dashboards & Reports",
        "Website Security & SSL",
        "Ongoing IT Support & Care"
      ]
    },
    portfolio: {
      tag: "Our Work",
      title: "Projects We",
      titleHighlight: "Have Built",
      subtitle: "Real websites, apps, and software platforms built for different business needs.",
      ctaLabel: "Ask About a Similar Project",
      items: []
    },
    packages: {
      tag: "Flexible Plans",
      title: "Simple Ways",
      titleHighlight: "To Work With Us",
      subtitle: "Choose the setup that matches what you want to build—clear scope and friendly support.",
      disclaimer: "We confirm the exact plan and timeline after understanding what you need.",
      popularBadge: "Most Popular",
      ctaPrefix: "Ask About",
      items: [
        {
          name: "Website & Portal",
          tier: "For Businesses & Startups",
          price: "Custom Plan",
          suffix: "Project Based",
          popular: false,
          suitable: "Best if you need a clean, fast business website or service portal.",
          deliveryTime: "Fast Delivery",
          features: [
            "Modern, mobile-friendly website design",
            "Easy contact & inquiry forms",
            "Direct WhatsApp chat button",
            "Google-friendly basic SEO setup",
            "Domain, SSL & live hosting setup",
            "Full code and website ownership"
          ]
        },
        {
          name: "Custom Software & CRM",
          tier: "Complete Business System",
          price: "Milestone Plan",
          suffix: "Full Build",
          popular: true,
          suitable: "Best if you need custom dashboards, databases, staff roles, and workflows.",
          deliveryTime: "Step-by-Step Delivery",
          features: [
            "Custom web app with secure login",
            "Staff roles and team permissions",
            "Lead, task, HR & project modules",
            "WhatsApp, payment & API connections",
            "Admin panel to manage your content",
            "Full testing before going live"
          ]
        },
        {
          name: "Tech Support & Upgrades",
          tier: "Hosting, Fixes & Updates",
          price: "Monthly / Flexible",
          suffix: "Ongoing Care",
          popular: false,
          suitable: "Best if you want regular updates, bug fixes, speed checks, and hosting help.",
          deliveryTime: "Ongoing Support",
          features: [
            "Upgrade and speed up old websites",
            "Quick bug fixes and security checks",
            "Database backups and server care",
            "Adding new pages or features anytime",
            "Clear guides for your team",
            "Direct support on call and WhatsApp"
          ]
        }
      ]
    },
    testimonials: {
      tag: "Why Choose Us",
      title: "How We Keep",
      titleHighlight: "Quality High",
      subtitle: "We focus on clean work, simple designs, strong security, and honest communication.",
      ratingText: "Dedicated to simple, reliable IT & software services",
      items: [
        {
          quote: "We write clean, organized code so your website or software stays fast and easy to update as your work grows.",
          author: "Clean Code",
          designation: "Built to last and scale",
          city: "Quality Standard",
          rating: 5,
          verified: "Reliable"
        },
        {
          quote: "Every portal includes safe login, clear team permissions, and data checks to keep your business info protected.",
          author: "Safe & Secure",
          designation: "Protected logins and data",
          city: "Security First",
          rating: 5,
          verified: "Protected"
        },
        {
          quote: "From simple websites to CRM dashboards, mobile apps, and API links, we build solutions that fit your exact needs.",
          author: "All-in-One IT",
          designation: "Web, Apps & Custom Software",
          city: "Flexible Scope",
          rating: 5,
          verified: "Custom Fit"
        },
        {
          quote: "From our first chat to launch and daily updates afterward, we explain everything clearly without confusing jargon.",
          author: "Friendly Support",
          designation: "Help before and after launch",
          city: "Full Care",
          rating: 5,
          verified: "Always Ready"
        }
      ]
    },
    process: {
      tag: "How We Work",
      title: "Simple 5-Step",
      titleHighlight: "Work Process",
      subtitle: "An easy, step-by-step way to take your project from an idea to a live product.",
      steps: [
        {
          title: "1. Share Your Idea",
          desc: "Tell us what website, app, or software you need and what you want it to do."
        },
        {
          title: "2. Clear Plan & Quote",
          desc: "We share a simple plan with features, timeline, and clear cost before starting."
        },
        {
          title: "3. Clean Design",
          desc: "We design easy-to-use screens that look great on phones and computers."
        },
        {
          title: "4. Build & Test",
          desc: "Our team builds your project and checks every button, form, and page."
        },
        {
          title: "5. Go Live & Support",
          desc: "We put your project online and help you with updates and support afterward."
        }
      ]
    },
    leadForm: {
      tag: "Get In Touch",
      title: "Tell Us About",
      titleHighlight: "Your Project",
      subtitle: "Fill in the short form below. Our team will review your message and contact you soon.",
      points: [
        "IT services only—websites, mobile apps, and software",
        "Clear pricing and simple explanation with zero confusion",
        "Full help from planning to launch and beyond"
      ],
      consent: "Your details are safe with us and used only to talk about your project.",
      nameLabel: "Your Name",
      namePlaceholder: "Enter your full name",
      phoneLabel: "Phone / WhatsApp Number",
      phonePlaceholder: "9876543210",
      businessLabel: "Company / Project Name",
      businessPlaceholder: "e.g. Your Business or Project Name",
      reqLabel: "What Do You Need?",
      reqSelect: "— Choose a Service —",
      extraLabel: "More Details (Optional)",
      extraPlaceholder: "e.g. Website, mobile app, CRM, timeline...",
      otherSpecifyLabel: "Write Your Requirement",
      otherSpecifyPlaceholder: "e.g. School ERP, Online Store, Custom App...",
      submitBtn: "Send Project Details",
      submitting: "Sending...",
      successTitle: "Thank You! Message Received.",
      successMsg: "We have received your project details. Our team will contact you shortly.",
      urgentMsg: "Want to chat right now? Message us directly on WhatsApp:"
    },
    faq: {
      tag: "Common Questions",
      title: "Frequently Asked",
      titleHighlight: "Questions",
      subtitle: "Simple answers about our IT services, how we work, and what you get.",
      items: [
        {
          q: "What services do you provide?",
          a: "We provide IT services only—including business websites, web portals, mobile apps, custom CRM/ERP software, online stores, cloud hosting, and ongoing tech support."
        },
        {
          q: "Can I manage my website content myself?",
          a: "Yes. We provide a simple Admin panel where you can update Hero banners, images, services, projects, and contact details anytime."
        },
        {
          q: "Do you build mobile apps too?",
          a: "Yes. We build Android and iOS mobile apps as well as mobile-friendly web applications."
        },
        {
          q: "Will I own the code and website?",
          a: "Yes. Once your project is completed, you get full ownership of your website, domain, and source code."
        },
        {
          q: "Can you fix or upgrade my old website?",
          a: "Yes. We can speed up, redesign, fix bugs, and add new features to your existing website or software."
        },
        {
          q: "How do we get started?",
          a: "Just fill out the inquiry form above or message us on WhatsApp. We will understand your idea and share a clear plan and timeline."
        }
      ]
    },
    finalCta: {
      title: "Ready to Build Your",
      titleHighlight: "Website, App, or Software?",
      subtitle: "Share your idea with us today and get a clear, simple plan for your IT project.",
      primary: "Start Your Project",
      secondary: "Chat on WhatsApp"
    },
    footer: {
      aboutTitle: "About ASHWeb",
      brandDesc: "Dedicated IT services—building fast websites, mobile apps, custom CRM/ERP software, and reliable tech support.",
      servicesTitle: "Services",
      portfolioTitle: "Solutions",
      contactTitle: "Contact Us",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      refund: "Milestone Policy",
      privacyNote: "Your details and project data are kept safe and private.",
      copyright: "All rights reserved. IT & Software Services."
    }
  },

  hi: {
    nav: {
      services: "सर्विसेज",
      portfolio: "प्रोजेक्ट्स",
      packages: "प्लान्स",
      reviews: "गुणवत्ता",
      process: "प्रोसेस",
      faq: "सवाल-जवाब",
      whatsapp: "WhatsApp",
      consultation: "प्रोजेक्ट शुरू करें",
      langSwitch: "English"
    },
    hero: {
      tag: "IT सर्विसेज और सॉफ्टवेयर समाधान",
      titleLine1: "हम बनाते हैं",
      titleHighlight: "वेबसाइट, ऐप और",
      titleLine2: "कस्टम सॉफ्टवेयर।",
      valuePill: "वेबसाइट • मोबाइल ऐप • बिजनेस सॉफ्टवेयर • टेक सपोर्ट",
      subtitle: "हम केवल IT सर्विसेज देते हैं—आपके काम के लिए तेज वेबसाइट, मोबाइल ऐप, CRM/ERP सॉफ्टवेयर और आसान डिजिटल टूल्स बनाते हैं।",
      primaryCta: "प्रोजेक्ट शुरू करें",
      secondaryCta: "हमारी सर्विसेज देखें",
      whatsappCta: "WhatsApp पर बात करें",
      supportingText: "आसान भाषा • साफ प्लान • पूरा टेक्निकल सपोर्ट",
      badges: [
        "केवल IT व सॉफ्टवेयर सर्विसेज",
        "वेबसाइट, ऐप व कस्टम टूल्स",
        "साफ व मोबाइल-फ्रेंडली डिजाइन",
        "निरंतर अपडेट व सपोर्ट"
      ],
      panelTitle: "ashweb / it-services",
      panelBadge: "IT Services",
      panelMainLabel: "हम क्या बनाते हैं",
      panelMainTitle: "वेबसाइट, ऐप और सॉफ्टवेयर",
      panelMainSub: "वेबसाइट • मोबाइल ऐप • CRM व ERP • टेक सपोर्ट",
      panelCards: [
        { label: "वेबसाइट व पोर्टल", desc: "तेज और मोबाइल-फ्रेंडली बिजनेस वेबसाइट" },
        { label: "बिजनेस सॉफ्टवेयर", desc: "आसान CRM, ERP और टीम डैशबोर्ड" },
        { label: "ऐप व क्लाउड", desc: "मोबाइल ऐप, API और होस्टिंग सेटअप" }
      ],
      floatCards: [],
      bottomHighlights: [
        { value: "IT सर्विसेज", label: "वेबसाइट, ऐप व सॉफ्टवेयर" },
        { value: "कस्टम बिल्ड", label: "आपके काम के अनुसार" },
        { value: "पूरा सपोर्ट", label: "सेटअप, अपडेट व केयर" }
      ]
    },
    trustStrip: {
      notice: "हम केवल IT सर्विसेज देते हैं—बिजनेस के लिए भरोसेमंद वेबसाइट, मोबाइल ऐप और कस्टम सॉफ्टवेयर बनाते हैं।",
      pillars: [
        { value: "वेब व ऐप्स", label: "वेबसाइट और मोबाइल ऐप" },
        { value: "CRM व ERP", label: "आसान बिजनेस सॉफ्टवेयर" },
        { value: "क्लाउड व API", label: "तेज होस्टिंग व कनेक्शन" },
        { value: "टेक सपोर्ट", label: "अपडेट, फिक्स व केयर" }
      ],
      logosTitle: "हम किन चीजों पर काम करते हैं",
      logos: [
        { name: "वेबसाइट", city: "वेब", type: "तेज व मोबाइल रेडी" },
        { name: "मोबाइल ऐप", city: "ऐप्स", type: "Android व iOS" },
        { name: "CRM व ERP", city: "सॉफ्टवेयर", type: "रोजमर्रा के टूल्स" },
        { name: "ऑनलाइन स्टोर", city: "शॉपिंग", type: "आसान UPI पेमेंट" },
        { name: "क्लाउड होस्टिंग", city: "सर्वर", type: "सुरक्षित व भरोसेमंद" },
        { name: "टेक सपोर्ट", city: "केयर", type: "अपडेट व सुधार" }
      ]
    },
    beforeAfter: {
      tag: "साफ अंतर",
      title: "अच्छा सॉफ्टवेयर काम को",
      titleHighlight: "कैसे आसान बनाता है",
      subtitle: "देखें कि व्यवस्थित वेबसाइट और सॉफ्टवेयर मैन्युअल काम के मुकाबले कितना समय बचाते हैं।",
      recommendedBadge: "बेहतर तरीका",
      ctaText: "अपने काम के लिए आसान सिस्टम बनवाने हेतु हमसे बात करें",
      before: {
        badge: "बिखरा हुआ और मैन्युअल काम",
        points: [
          "अलग-अलग फाइलों और चैट्स में बिखरा डेटा",
          "धीमी वेबसाइट जो मोबाइल पर ठीक से नहीं खुलती",
          "लीड्स, ऑर्डर या काम ट्रैक करने का कोई आसान तरीका नहीं",
          "टीम एक्सेस और रिकॉर्ड्स संभालने में परेशानी",
          "कोई समस्या आने पर टेक्निकल मदद न मिलना"
        ]
      },
      after: {
        badge: "साफ ASHWeb IT सेटअप",
        points: [
          "सभी लीड्स, काम और रिकॉर्ड एक ही साफ जगह पर",
          "फोन और लैपटॉप दोनों पर तेज चलने वाली वेबसाइट व ऐप",
          "सुरक्षित लॉगिन और टीम के हिसाब से एक्सेस",
          "भरोसेमंद होस्टिंग और स्मूथ परफॉर्मेंस",
          "अपडेट और मदद के लिए हमेशा उपलब्ध सपोर्ट"
        ]
      }
    },
    problem: {
      tag: "आम समस्याएं",
      title: "टेक्निकल परेशानियां",
      titleHighlight: "जिन्हें हम हल करते हैं",
      subtitle: "बढ़ती टीमों को उलझाने वाले टूल्स नहीं, बल्कि आसान और भरोसेमंद सॉफ्टवेयर चाहिए।",
      items: [
        {
          icon: "Search",
          title: "धीमी या पुरानी वेबसाइट",
          desc: "ऐसी वेबसाइट जो खुलने में समय लेती है या मोबाइल पर सही नहीं दिखती।"
        },
        {
          icon: "ShieldAlert",
          title: "डेटा व सुरक्षा की चिंता",
          desc: "बिना सही लॉगिन और अलग-अलग टीम एक्सेस वाले टूल्स।"
        },
        {
          icon: "Clock",
          title: "ज्यादा मैन्युअल काम",
          desc: "हाथ से लीड्स और काम लिखने में रोज का काफी समय बर्बाद होना।"
        },
        {
          icon: "MessageSquare",
          title: "आपस में न जुड़े टूल्स",
          desc: "वेबसाइट, WhatsApp और CRM का एक साथ काम न करना।"
        },
        {
          icon: "TrendingDown",
          title: "बढ़ने पर धीमे पड़ने वाले सिस्टम",
          desc: "काम या ग्राहक बढ़ने पर पुराने सेटअप का साथ न दे पाना।"
        },
        {
          icon: "Frown",
          title: "सपोर्ट की कमी",
          desc: "बग ठीक करने या नए अपडेट जोड़ने के लिए कोई मदद न मिलना।"
        }
      ]
    },
    solution: {
      tag: "हमारा तरीका",
      title: "आसान और भरोसेमंद",
      titleHighlight: "IT समाधान",
      subtitle: "हम ऐसी साफ वेबसाइट, मोबाइल ऐप और सॉफ्टवेयर बनाते हैं जिन्हें कोई भी आसानी से चला सके।",
      items: [
        {
          icon: "Palette",
          title: "साफ और आधुनिक डिजाइन",
          desc: "आकर्षक और पढ़ने में आसान लेआउट।"
        },
        {
          icon: "Smartphone",
          title: "हर स्क्रीन पर परफेक्ट",
          desc: "मोबाइल, टैबलेट और कंप्यूटर पर स्मूथ अनुभव।"
        },
        {
          icon: "MessageCircle",
          title: "WhatsApp व API कनेक्शन",
          desc: "वेबसाइट को सीधे WhatsApp, फॉर्म और पेमेंट से जोड़ें।"
        },
        {
          icon: "FileText",
          title: "कस्टम CRM व ERP",
          desc: "एक ही डैशबोर्ड में लीड्स, काम, स्टाफ और रिपोर्ट्स देखें।"
        },
        {
          icon: "Search",
          title: "सुरक्षित डेटाबेस",
          desc: "आपका डेटा व्यवस्थित, सुरक्षित और बैकअप के साथ रहता है।"
        },
        {
          icon: "Zap",
          title: "लॉन्च और पूरा सपोर्ट",
          desc: "हम सब कुछ टेस्ट करके लाइव करते हैं और बाद में भी मदद करते हैं।"
        }
      ]
    },
    services: {
      tag: "हमारी सर्विसेज",
      title: "आपके लिए आसान और",
      titleHighlight: "भरोसेमंद IT सर्विसेज",
      subtitle: "वेबसाइट, मोबाइल ऐप या बिजनेस सॉफ्टवेयर बनाने और चलाने के लिए जरूरी हर सुविधा।",
      items: [
        "बिजनेस वेबसाइट डिजाइन",
        "वेब ऐप्स व कस्टम पोर्टल",
        "मोबाइल ऐप्स (Android व iOS)",
        "CRM व कस्टमर मैनेजमेंट",
        "स्कूल, कॉलेज व ऑफिस ERP",
        "ई-कॉमर्स व ऑनलाइन स्टोर",
        "ऑनलाइन पेमेंट सेटअप (UPI व कार्ड)",
        "WhatsApp व API कनेक्शन",
        "क्लाउड होस्टिंग व सर्वर सेटअप",
        "वेबसाइट स्पीड व SEO सेटअप",
        "सॉफ्टवेयर टेस्टिंग व बग फिक्स",
        "पुरानी वेबसाइट का अपडेट व रीडिजाइन",
        "डेटाबेस सेटअप व बैकअप",
        "एडमिन डैशबोर्ड व रिपोर्ट्स",
        "वेबसाइट सुरक्षा व SSL",
        "निरंतर IT सपोर्ट व देखभाल"
      ]
    },
    portfolio: {
      tag: "हमारा काम",
      title: "प्रोजेक्ट्स जो",
      titleHighlight: "हमने बनाए हैं",
      subtitle: "अलग-अलग जरूरतों के लिए बनाई गई असली वेबसाइट, ऐप्स और सॉफ्टवेयर।",
      ctaLabel: "ऐसे प्रोजेक्ट के बारे में पूछें",
      items: []
    },
    packages: {
      tag: "आसान प्लान्स",
      title: "हमारे साथ काम करने के",
      titleHighlight: "सरल तरीके",
      subtitle: "अपनी जरूरत के हिसाब से सही प्लान चुनें—साफ स्कोप और पूरा सपोर्ट।",
      disclaimer: "आपकी जरूरत समझने के बाद ही सही प्लान और समय तय किया जाता है।",
      popularBadge: "सबसे लोकप्रिय",
      ctaPrefix: "जानकारी लें:",
      items: [
        {
          name: "वेबसाइट व पोर्टल",
          tier: "बिजनेस व स्टार्टअप्स के लिए",
          price: "कस्टम प्लान",
          suffix: "प्रोजेक्ट आधारित",
          popular: false,
          suitable: "अगर आपको एक साफ और तेज बिजनेस वेबसाइट या सर्विस पोर्टल चाहिए।",
          deliveryTime: "तेज डिलीवरी",
          features: [
            "आधुनिक, मोबाइल-फ्रेंडली वेबसाइट डिजाइन",
            "आसान संपर्क व इन्क्वायरी फॉर्म",
            "सीधा WhatsApp चैट बटन",
            "गूगल के लिए बेसिक SEO सेटअप",
            "डोमेन, SSL और लाइव होस्टिंग",
            "कोड और वेबसाइट का पूरा हक"
          ]
        },
        {
          name: "कस्टम सॉफ्टवेयर व CRM",
          tier: "कम्पलीट बिजनेस सिस्टम",
          price: "माइलस्टोन प्लान",
          suffix: "पूर्ण निर्माण",
          popular: true,
          suitable: "अगर आपको कस्टम डैशबोर्ड, डेटाबेस और टीम एक्सेस वाला सिस्टम चाहिए।",
          deliveryTime: "स्टेप-बाय-स्टेप डिलीवरी",
          features: [
            "सुरक्षित लॉगिन के साथ कस्टम वेब ऐप",
            "स्टाफ के रोल और परमिशन सेटअप",
            "लीड, टास्क, HR और प्रोजेक्ट मॉड्यूल्स",
            "WhatsApp, पेमेंट और API कनेक्शन",
            "कंटेंट बदलने के लिए एडमिन पैनल",
            "लाइव होने से पहले पूरी टेस्टिंग"
          ]
        },
        {
          name: "टेक सपोर्ट व अपग्रेड",
          tier: "होस्टिंग, सुधार व अपडेट",
          price: "मासिक / फ्लेक्सिबल",
          suffix: "निरंतर देखभाल",
          popular: false,
          suitable: "अगर आपको नियमित अपडेट, बग फिक्स, स्पीड और होस्टिंग में मदद चाहिए।",
          deliveryTime: "निरंतर सपोर्ट",
          features: [
            "पुरानी वेबसाइट को अपग्रेड और तेज करना",
            "तुरंत बग फिक्स और सुरक्षा जांच",
            "डेटाबेस बैकअप और सर्वर देखभाल",
            "कभी भी नए पेज या फीचर्स जोड़ना",
            "आपकी टीम के लिए आसान गाइड",
            "कॉल और WhatsApp पर सीधा सपोर्ट"
          ]
        }
      ]
    },
    testimonials: {
      tag: "हमारी खासियत",
      title: "हम काम की गुणवत्ता",
      titleHighlight: "कैसे बनाए रखते हैं",
      subtitle: "हमारा ध्यान साफ काम, आसान डिजाइन, मजबूत सुरक्षा और सीधी बातचीत पर रहता है।",
      ratingText: "आसान और भरोसेमंद IT व सॉफ्टवेयर सेवाओं के लिए समर्पित",
      items: [
        {
          quote: "हम साफ और व्यवस्थित कोड लिखते हैं ताकि आपकी वेबसाइट या सॉफ्टवेयर तेज रहे और जरूरत पड़ने पर आसानी से अपडेट हो सके।",
          author: "साफ कोडिंग",
          designation: "लंबे समय तक चलने वाला सिस्टम",
          city: "क्वालिटी मानक",
          rating: 5,
          verified: "भरोसेमंद"
        },
        {
          quote: "हर पोर्टल में सुरक्षित लॉगिन, सही टीम एक्सेस और डेटा सुरक्षा का पूरा ध्यान रखा जाता है।",
          author: "सुरक्षित सिस्टम",
          designation: "सुरक्षित लॉगिन व डेटा",
          city: "सुरक्षा प्राथमिकता",
          rating: 5,
          verified: "सुरक्षित"
        },
        {
          quote: "सिंपल वेबसाइट से लेकर CRM डैशबोर्ड, मोबाइल ऐप और API कनेक्शन तक हम आपकी जरूरत के मुताबिक समाधान बनाते हैं।",
          author: "ऑल-इन-वन IT",
          designation: "वेब, ऐप व कस्टम सॉफ्टवेयर",
          city: "लचीला स्कोप",
          rating: 5,
          verified: "कस्टम फिट"
        },
        {
          quote: "पहली बातचीत से लेकर लॉन्च और बाद के अपडेट्स तक हम हर बात आसान भाषा में समझाते हैं।",
          author: "सहयोगी सपोर्ट",
          designation: "लॉन्च से पहले और बाद की मदद",
          city: "पूर्ण देखभाल",
          rating: 5,
          verified: "हमेशा तैयार"
        }
      ]
    },
    process: {
      tag: "काम करने का तरीका",
      title: "आसान 5-स्टेप",
      titleHighlight: "कार्य प्रक्रिया",
      subtitle: "आपके आइडिया से लेकर लाइव वेबसाइट या सॉफ्टवेयर तक एक सरल और साफ रास्ता।",
      steps: [
        {
          title: "1. अपना आइडिया बताएं",
          desc: "हमें बताएं कि आपको कैसी वेबसाइट, ऐप या सॉफ्टवेयर चाहिए।"
        },
        {
          title: "2. साफ प्लान व कीमत",
          desc: "शुरू करने से पहले हम आपको फीचर्स, समय और पक्की कीमत बताते हैं।"
        },
        {
          title: "3. साफ डिजाइन",
          desc: "हम फोन और कंप्यूटर दोनों पर अच्छे दिखने वाले आसान स्क्रीन तैयार करते हैं।"
        },
        {
          title: "4. निर्माण व जांच",
          desc: "हमारी टीम प्रोजेक्ट बनाती है और हर बटन व फॉर्म को अच्छे से जांचती है।"
        },
        {
          title: "5. लॉन्च व सपोर्ट",
          desc: "हम आपका प्रोजेक्ट लाइव करते हैं और आगे के अपडेट्स में भी मदद करते हैं।"
        }
      ]
    },
    leadForm: {
      tag: "संपर्क करें",
      title: "अपने प्रोजेक्ट के बारे में",
      titleHighlight: "हमें बताएं",
      subtitle: "नीचे दिया छोटा फॉर्म भरें। हमारी टीम आपकी बात देखकर जल्द ही आपसे संपर्क करेगी।",
      points: [
        "केवल IT सर्विसेज—वेबसाइट, मोबाइल ऐप और सॉफ्टवेयर",
        "बिना किसी उलझन के साफ कीमत और सरल जानकारी",
        "प्लानिंग से लेकर लॉन्च और आगे के सपोर्ट तक पूरी मदद"
      ],
      consent: "आपकी जानकारी हमारे पास सुरक्षित रहती है और इसका उपयोग केवल आपसे प्रोजेक्ट पर बात करने के लिए होता है।",
      nameLabel: "आपका नाम",
      namePlaceholder: "अपना पूरा नाम लिखें",
      phoneLabel: "मोबाइल / WhatsApp नंबर",
      phonePlaceholder: "9876543210",
      businessLabel: "कंपनी / प्रोजेक्ट का नाम",
      businessPlaceholder: "उदा. आपके बिजनेस या प्रोजेक्ट का नाम",
      reqLabel: "आपको क्या बनवाना है?",
      reqSelect: "— सर्विस चुनें —",
      extraLabel: "अधिक जानकारी (वैकल्पिक)",
      extraPlaceholder: "उदा. वेबसाइट, मोबाइल ऐप, CRM, समय...",
      otherSpecifyLabel: "अपनी जरूरत लिखें",
      otherSpecifyPlaceholder: "उदा. स्कूल ERP, ऑनलाइन स्टोर, कस्टम ऐप...",
      submitBtn: "डिटेल्स भेजें",
      submitting: "भेजा जा रहा है...",
      successTitle: "धन्यवाद! आपकी जानकारी मिल गई है।",
      successMsg: "हमने आपकी प्रोजेक्ट डिटेल्स प्राप्त कर ली हैं। हमारी टीम जल्द ही आपसे संपर्क करेगी।",
      urgentMsg: "अभी बात करना चाहते हैं? सीधे WhatsApp पर मैसेज करें:"
    },
    faq: {
      tag: "आम सवाल",
      title: "अक्सर पूछे जाने वाले",
      titleHighlight: "सवाल (FAQ)",
      subtitle: "हमारी IT सेवाओं, काम करने के तरीके और प्रोजेक्ट से जुड़े सरल जवाब।",
      items: [
        {
          q: "आप कौन-कौन सी सेवाएं देते हैं?",
          a: "हम केवल IT सर्विसेज देते हैं—जैसे बिजनेस वेबसाइट, वेब पोर्टल, मोबाइल ऐप, कस्टम CRM/ERP सॉफ्टवेयर, ऑनलाइन स्टोर, क्लाउड होस्टिंग और टेक सपोर्ट।"
        },
        {
          q: "क्या मैं वेबसाइट का कंटेंट खुद बदल सकता हूँ?",
          a: "जी हाँ। हम एक आसान एडमिन पैनल देते हैं जहाँ से आप कभी भी बैनर, फोटो, सर्विसेज, प्रोजेक्ट्स और कॉन्टैक्ट डिटेल्स बदल सकते हैं।"
        },
        {
          q: "क्या आप मोबाइल ऐप भी बनाते हैं?",
          a: "जी हाँ। हम Android और iOS मोबाइल ऐप के साथ-साथ मोबाइल-फ्रेंडली वेब ऐप भी बनाते हैं।"
        },
        {
          q: "क्या वेबसाइट और कोड का मालिक मैं रहूँगा?",
          a: "जी हाँ। प्रोजेक्ट पूरा होने पर वेबसाइट, डोमेन और सोर्स कोड का पूरा हक आपका होता है।"
        },
        {
          q: "क्या आप मेरी पुरानी वेबसाइट को सुधार या अपग्रेड कर सकते हैं?",
          a: "जी हाँ। हम पुरानी वेबसाइट या सॉफ्टवेयर को तेज बना सकते हैं, नया लुक दे सकते हैं और नए फीचर्स जोड़ सकते हैं।"
        },
        {
          q: "हम शुरुआत कैसे करें?",
          a: "बस ऊपर दिया फॉर्म भरें या WhatsApp पर मैसेज करें। हम आपकी जरूरत समझकर आपको साफ प्लान और समय बताएंगे।"
        }
      ]
    },
    finalCta: {
      title: "क्या आप अपनी",
      titleHighlight: "वेबसाइट, ऐप या सॉफ्टवेयर बनवाने के लिए तैयार हैं?",
      subtitle: "आज ही हमें अपनी जरूरत बताएं और अपने IT प्रोजेक्ट के लिए एक आसान प्लान पाएं।",
      primary: "प्रोजेक्ट शुरू करें",
      secondary: "WhatsApp पर बात करें"
    },
    footer: {
      aboutTitle: "ASHWeb के बारे में",
      brandDesc: "समर्पित IT सेवाएं—तेज वेबसाइट, मोबाइल ऐप, कस्टम CRM/ERP सॉफ्टवेयर और भरोसेमंद टेक सपोर्ट।",
      servicesTitle: "सर्विसेज",
      portfolioTitle: "समाधान",
      contactTitle: "संपर्क करें",
      privacy: "प्राइवेसी पॉलिसी",
      terms: "सेवा की शर्तें",
      refund: "माइलस्टोन पॉलिसी",
      privacyNote: "आपकी जानकारी और प्रोजेक्ट डेटा सुरक्षित व गोपनीय रखा जाता है।",
      copyright: "सर्वाधिकार सुरक्षित। IT व सॉफ्टवेयर सेवाएं।"
    }
  }
};

export const projectTypeOptions = {
  en: [
    "Business Website",
    "Web App / Custom Portal",
    "CRM / ERP Software",
    "Mobile App (Android / iOS)",
    "E-Commerce / Online Store",
    "Hosting, Speed & Upgrades",
    "API & WhatsApp Connections",
    "Other IT Service & Support"
  ],
  hi: [
    "बिजनेस वेबसाइट",
    "वेब ऐप / कस्टम पोर्टल",
    "CRM / ERP सॉफ्टवेयर",
    "मोबाइल ऐप (Android / iOS)",
    "ई-कॉमर्स / ऑनलाइन स्टोर",
    "होस्टिंग, स्पीड व अपग्रेड",
    "API व WhatsApp कनेक्शन",
    "अन्य IT सर्विस व सपोर्ट"
  ]
};

export const requirements = {
  en: [
    "Business Website",
    "Custom CRM / ERP Software",
    "Web App & API Setup",
    "Mobile App Development",
    "Tech Support & Maintenance",
    "Other IT Help"
  ],
  hi: [
    "बिजनेस वेबसाइट",
    "कस्टम CRM / ERP सॉफ्टवेयर",
    "वेब ऐप व API सेटअप",
    "मोबाइल ऐप डेवलपमेंट",
    "टेक सपोर्ट व देखभाल",
    "अन्य IT मदद"
  ]
};
