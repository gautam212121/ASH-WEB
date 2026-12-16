export const CONTACT = {
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "contact@ashwebsite.com",
  instagram: "https://instagram.com",
  linkedin: "https://linkedin.com",
  whatsappMessageEn: "Hello ASHWeb! I would like to discuss an IT services requirement (web development, custom software, CRM/ERP, cloud, or technical support). Please share details.",
  whatsappMessageHi: "Namaste ASHWeb! Mujhe IT services (website development, custom software, CRM/ERP, cloud ya technical support) ke baare mein baat karni hai. Kripya details share karein."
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
      services: "IT Services",
      portfolio: "IT Solutions",
      packages: "Engagement",
      reviews: "Standards",
      process: "How It Works",
      faq: "FAQ",
      whatsapp: "WhatsApp Us",
      consultation: "Request IT Service",
      langSwitch: "हिन्दी"
    },
    hero: {
      tag: "This project is provided for IT services only",
      titleLine1: "End-to-End",
      titleHighlight: "IT Services & Software",
      titleLine2: "Built Across Multiple Domains.",
      valuePill: "Web Platforms • Custom CRM & ERP • APIs & Cloud • Ongoing IT Support",
      subtitle: "This project is provided for IT services only. We have developed multiple scalable web applications, enterprise portals, internal business tools, and custom IT solutions tailored for diverse technical categories.",
      primaryCta: "Discuss Your IT Requirement",
      secondaryCta: "Explore IT Solutions",
      whatsappCta: "Talk on WhatsApp",
      supportingText: "Focused strictly on IT services, software engineering, and technical delivery • No third-party clutter",
      badges: [
        "IT Services Only Platform",
        "Multiple IT Modules & Projects Developed",
        "Custom Web, App & Backend Engineering",
        "Dedicated Technical Maintenance & Support"
      ],
      panelTitle: "ashweb / it-services-overview",
      panelBadge: "IT Services Only",
      panelMainLabel: "Core IT Scope",
      panelMainTitle: "Multiple IT Solutions Developed",
      panelMainSub: "Web Apps • Enterprise Portals • APIs • Cloud & QA",
      panelCards: [
        { label: "Web & Portals", desc: "Next.js, React & responsive portals" },
        { label: "Software & CRM", desc: "Role-based workflows & dashboards" },
        { label: "APIs & Databases", desc: "REST APIs, Prisma & SQL architecture" }
      ],
      floatCards: [
        { icon: "💻", title: "IT Services Only", detail: "Dedicated software & web delivery", tone: "blue" },
        { icon: "🧩", title: "Multiple Solutions", detail: "CRM, ERP, Portals & APIs", tone: "green" },
        { icon: "⚙️", title: "Full-Stack Tech", detail: "Frontend, Backend & Database", tone: "violet" },
        { icon: "🛡️", title: "Ongoing Support", detail: "Maintenance, QA & Deployments", tone: "amber" }
      ],
      bottomHighlights: [
        { value: "IT Only", label: "Dedicated Scope & Purpose" },
        { value: "Multi-Domain", label: "Software & Web Solutions Built" },
        { value: "Full-Stack", label: "Engineering, Cloud & Support" }
      ]
    },
    trustStrip: {
      notice: "This project is provided for IT services only — designed to showcase our software engineering, web development, and multi-category IT capabilities.",
      pillars: [
        { value: "Web & Apps", label: "Frontend, Full-Stack & Mobile Engineering" },
        { value: "CRM & ERP", label: "Custom Internal Business Platforms" },
        { value: "APIs & Cloud", label: "Backend Services, Auth & Deployments" },
        { value: "IT Support", label: "Maintenance, QA & System Upgrades" }
      ],
      logosTitle: "Multiple IT Categories & Technical Domains Covered",
      logos: [
        { name: "Web Engineering", city: "Frontend & SSR", type: "Next.js / React" },
        { name: "Backend & APIs", city: "Server Architecture", type: "Node.js / Fastify" },
        { name: "Database Design", city: "Structured Data", type: "MySQL / PostgreSQL" },
        { name: "CRM & ERP Systems", city: "Operations", type: "Role-Based Modules" },
        { name: "Cloud & DevOps", city: "Hosting & CI/CD", type: "Vercel / Linux" },
        { name: "QA & Maintenance", city: "Reliability", type: "Testing & Support" }
      ]
    },
    beforeAfter: {
      tag: "IT Architecture Comparison",
      title: "Why Structured IT Engineering",
      titleHighlight: "Outperforms Disconnected Tools",
      subtitle: "Compare fragmented manual setups against a unified, maintainable IT architecture built specifically for long-term technical operations.",
      recommendedBadge: "Structured IT Architecture",
      ctaText: "Discuss your IT architecture and technical requirements with our team",
      before: {
        badge: "Fragmented Systems & Ad-Hoc Setups",
        points: [
          "Disconnected spreadsheets and isolated tools with no centralized data flow",
          "Unstructured codebases that are difficult to scale, debug, or maintain",
          "No role-based access control or proper separation between modules",
          "Manual deployments and inconsistent environment configurations",
          "Lack of technical documentation, testing, and ongoing IT support"
        ]
      },
      after: {
        badge: "ASHWeb Unified IT Services Architecture",
        points: [
          "Modular web, CRM, and portal systems built on clean relational databases",
          "Maintainable full-stack codebase with clear API contracts and validation",
          "Granular role-based access control (RBAC) and department-level modules",
          "Reliable cloud deployment workflows with environment-safe configuration",
          "Dedicated QA verification, version control, and post-launch IT maintenance"
        ]
      }
    },
    problem: {
      tag: "IT Challenges We Solve",
      title: "Common Technical Bottlenecks",
      titleHighlight: "Across Growing Organizations",
      subtitle: "Modern teams need dependable software, secure portals, and clean integrations rather than patchwork fixes.",
      items: [
        {
          icon: "Search",
          title: "Legacy & Slow Web Systems",
          desc: "Outdated websites and rigid portals that fail on mobile devices, load slowly, and block smooth user workflows."
        },
        {
          icon: "ShieldAlert",
          title: "Access Control & Security Gaps",
          desc: "Internal portals without proper authentication, permission scoping, or audit logging expose operational data to unnecessary risk."
        },
        {
          icon: "Clock",
          title: "Manual Operational Workflows",
          desc: "Managing leads, tasks, approvals, and records manually across disconnected files slows down every department."
        },
        {
          icon: "MessageSquare",
          title: "Missing API & System Integrations",
          desc: "External platforms, messaging channels, and databases remain isolated when custom API bridges and webhooks are not engineered."
        },
        {
          icon: "TrendingDown",
          title: "Unscalable Single-Purpose Builds",
          desc: "Hardcoded scripts that cannot adapt when an organization adds new teams, departments, or IT service modules."
        },
        {
          icon: "Frown",
          title: "Lack of Ongoing IT Maintenance",
          desc: "Projects launched without version control, bug tracking, or reliable technical support quickly accumulate downtime and errors."
        }
      ]
    },
    solution: {
      tag: "IT Engineering Approach",
      title: "Comprehensive IT Services",
      titleHighlight: "For Web, Software & Other IT Categories",
      subtitle: "This project is provided for IT services only. Beyond core web development, we cover multiple IT categories and technical modules built for reliability.",
      items: [
        {
          icon: "Palette",
          title: "Custom Web & Portal UI/UX",
          desc: "Clean, responsive interfaces built with React and Next.js for public portals, client dashboards, and internal tools."
        },
        {
          icon: "Smartphone",
          title: "Cross-Device Application Design",
          desc: "Consistent usability across desktop workstations, tablets, and mobile browsers with structured component systems."
        },
        {
          icon: "MessageCircle",
          title: "API, Webhook & Channel Sync",
          desc: "Secure REST APIs, webhook handlers, and third-party communication integrations connecting your applications cleanly."
        },
        {
          icon: "FileText",
          title: "CRM, ERP & Department Modules",
          desc: "Custom multi-module software covering leads, tasks, project tracking, HR records, and role-based permissions."
        },
        {
          icon: "Search",
          title: "Database & Backend Engineering",
          desc: "Normalized relational schemas, Prisma ORM workflows, input validation, and structured audit trails."
        },
        {
          icon: "Zap",
          title: "Deployment, QA & IT Support",
          desc: "Git workflows, staging verification, cloud hosting setup, monitoring, and continuous technical maintenance."
        }
      ]
    },
    services: {
      tag: "IT Services & Other IT Categories",
      title: "Provided Strictly For IT Services —",
      titleHighlight: "Multiple Technical Capabilities",
      subtitle: "From core web engineering to specialized IT infrastructure, software modules, and technical support categories.",
      items: [
        "Custom Web Application Development",
        "Enterprise CRM & ERP Software Systems",
        "Frontend Engineering (React & Next.js)",
        "Backend API & Microservice Architecture",
        "Database Design & Migration (SQL / Prisma)",
        "Role-Based Access & Admin Consoles",
        "Mobile App Development (Android & iOS)",
        "Cloud Hosting, CI/CD & Server Setup",
        "Third-Party API & Payment Integrations",
        "IT Project & Sprint Management Tools",
        "QA Testing, Bug Tracking & Code Audits",
        "Legacy Software Redesign & Maintenance",
        "Technical Documentation & API Specs",
        "Automated Workflows & Notification Systems",
        "Website Security, SSL & Hardening",
        "Dedicated IT Helpdesk & Technical Support"
      ]
    },
    portfolio: {
      tag: "Developed Multiple IT Solutions",
      title: "Multiple IT Projects &",
      titleHighlight: "Technical Systems Developed",
      subtitle: "Examples of the multiple software systems, web portals, and IT service modules engineered across different technical categories.",
      ctaLabel: "Request Similar IT Solution",
      items: [
        {
          client: "Multi-Module CRM Suite",
          category: "Enterprise Software",
          city: "Web & API Platform",
          title: "Role-Based Lead, Task & Department Management Platform",
          result: "Unified CRM, HR & IT Department Workflows",
          metric: "Dynamic RBAC, Audit Logs & Multi-Module Architecture",
          gradient: "from-blue-600 via-indigo-600 to-slate-800",
          emoji: "🧩",
          tags: ["Next.js", "REST API", "Role Permissions"]
        },
        {
          client: "IT Delivery & Tracking Portal",
          category: "IT Operations",
          city: "Internal Engineering",
          title: "Project, Sprint, Bug Tracking & Release Workspace",
          result: "24 Structured IT Sub-Modules Supported",
          metric: "Projects, Sprints, Bugs, QA, Repos & Deployments",
          gradient: "from-cyan-500 via-blue-600 to-indigo-700",
          emoji: "⚙️",
          tags: ["Sprint Tracking", "Bug & QA Logs", "Release Control"]
        },
        {
          client: "Dynamic Content & CMS Engine",
          category: "Web Platform",
          city: "Full-Stack Web",
          title: "Admin-Controlled Landing & Portfolio Management System",
          result: "Database-Backed Public Content & Media Sync",
          metric: "Media Uploads, Dynamic Categories & Form Routing",
          gradient: "from-emerald-500 via-teal-600 to-cyan-600",
          emoji: "🌐",
          tags: ["Dynamic Forms", "Media Management", "CMS API"]
        },
        {
          client: "Institutional & EdTech Portals",
          category: "Education IT",
          city: "Custom Software",
          title: "College / Academy ERP & Student Inquiry Portal",
          result: "Centralized Admissions, Courses & Record Workflows",
          metric: "Structured Data Schemas & Automated Notifications",
          gradient: "from-purple-600 via-indigo-600 to-pink-600",
          emoji: "🎓",
          tags: ["ERP Modules", "Portal Auth", "Structured DB"]
        },
        {
          client: "E-Commerce & Billing Systems",
          category: "Commerce IT",
          city: "Web & Payments",
          title: "Product Catalog, Order Flow & Payment Gateway Integration",
          result: "API-Driven Checkout, Invoices & Order Tracking",
          metric: "Webhook Verification & Inventory Management",
          gradient: "from-orange-500 via-amber-500 to-red-500",
          emoji: "💳",
          tags: ["Payment APIs", "Order System", "Responsive UI"]
        },
        {
          client: "API & Automation Connectors",
          category: "Other IT Services",
          city: "Cloud & Integrations",
          title: "Meta Lead Sync, WhatsApp & Webhook Integration Layer",
          result: "Automated Cross-Platform Data Synchronization",
          metric: "Secure Token Handling & Reliable Event Ingestion",
          gradient: "from-rose-500 via-pink-600 to-orange-500",
          emoji: "🔗",
          tags: ["Webhooks", "API Integration", "Automation"]
        }
      ]
    },
    packages: {
      tag: "IT Engagement Models",
      title: "Flexible IT Service",
      titleHighlight: "Engagement & Delivery Models",
      subtitle: "This project is provided for IT services only. Choose a delivery model tailored to your technical scope—no rigid templates or hidden terms.",
      disclaimer: "Project scope, architecture, and delivery schedule are finalized after a technical requirement review.",
      popularBadge: "Most Requested",
      ctaPrefix: "Inquire About",
      items: [
        {
          name: "Web & Portal Engineering",
          tier: "Frontend & Public Portals",
          price: "Custom Scope",
          suffix: "Project-Based",
          popular: false,
          suitable: "Ideal for custom business websites, service portals, and responsive web interfaces.",
          deliveryTime: "Scope-Based Schedule",
          features: [
            "Modern Next.js / React Responsive Frontend",
            "Clean Component Architecture & Multilingual Ready",
            "Structured Inquiry & Dynamic Category Forms",
            "Technical SEO, Metadata & Clean Routing",
            "SSL, Domain Configuration & Cloud Deployment",
            "Full Source Code & Repository Handover"
          ]
        },
        {
          name: "Full-Stack Software & CRM/ERP",
          tier: "Custom IT Platforms",
          price: "Milestone Scope",
          suffix: "End-to-End Build",
          popular: true,
          suitable: "Built for organizations needing custom dashboards, databases, APIs, and multi-department workflows.",
          deliveryTime: "Sprint-Based Delivery",
          features: [
            "Full-Stack Frontend, Backend API & SQL Database",
            "Role-Based Access Control (RBAC) & Auth Security",
            "Department Modules (CRM, IT, HR, Tasks, Analytics)",
            "Third-Party APIs, Webhooks & Payment Integrations",
            "Admin Controls, Audit Logs & Validation",
            "Staging QA Testing & Production Deployment"
          ]
        },
        {
          name: "Other IT Services & Retainer",
          tier: "Cloud, QA & Support",
          price: "Flexible Plan",
          suffix: "Ongoing IT Care",
          popular: false,
          suitable: "Designed for ongoing maintenance, system upgrades, cloud DevOps, bug fixes, and technical support.",
          deliveryTime: "Continuous Support",
          features: [
            "Legacy Codebase Refactoring & Speed Upgrades",
            "Bug Fixing, QA Verification & Security Patches",
            "Database Optimization & Backup Workflows",
            "Server Monitoring & CI/CD Pipeline Management",
            "API Documentation & Technical Handover Guides",
            "Dedicated Engineering & Helpdesk Assistance"
          ]
        }
      ]
    },
    testimonials: {
      tag: "IT Delivery Standards",
      title: "Engineering Principles Behind",
      titleHighlight: "Every IT Solution We Build",
      subtitle: "Rather than marketing hype, we focus on clean engineering standards, security, maintainability, and transparent IT delivery.",
      ratingText: "Provided strictly for IT services, software engineering & technical support",
      items: [
        {
          quote: "Every module is engineered with clean separation between UI components, API validation, and relational database models so your team can scale without rewrites.",
          author: "Modular Architecture",
          designation: "Maintainable Full-Stack Codebase",
          city: "Engineering Standard",
          rating: 5,
          verified: "Code Quality"
        },
        {
          quote: "Authentication, role-based permissions, input validation, and environment-safe configuration are built into the foundation of every portal and software platform.",
          author: "Security & RBAC",
          designation: "Protected Multi-User Access",
          city: "Platform Integrity",
          rating: 5,
          verified: "Access Control"
        },
        {
          quote: "We have developed multiple systems across web portals, CRM/ERP workflows, dynamic forms, and API integrations—adapting cleanly to each IT category.",
          author: "Multi-Domain Delivery",
          designation: "Web, Software & Other IT Services",
          city: "Versatile Stack",
          rating: 5,
          verified: "Multiple Projects"
        },
        {
          quote: "From requirement specification and database modeling to QA verification, deployment, and post-launch maintenance, every step stays documented and transparent.",
          author: "Lifecycle Support",
          designation: "QA, Deployment & Maintenance",
          city: "End-to-End IT",
          rating: 5,
          verified: "Full Support"
        }
      ]
    },
    process: {
      tag: "IT Delivery Workflow",
      title: "Structured Software &",
      titleHighlight: "IT Service Delivery Process",
      subtitle: "A clear engineering lifecycle from technical discovery to deployment and ongoing maintenance.",
      steps: [
        {
          title: "1. Requirement Analysis",
          desc: "We review your technical goals, user roles, integrations, and IT category scope."
        },
        {
          title: "2. Architecture & Scope",
          desc: "We define database schemas, API endpoints, UI flows, and milestone deliverables."
        },
        {
          title: "3. UI/UX & Prototyping",
          desc: "Clean, responsive interfaces are crafted for desktop, tablet, and mobile screens."
        },
        {
          title: "4. Engineering & QA",
          desc: "Full-stack implementation with validation, permission checks, and functional testing."
        },
        {
          title: "5. Launch & IT Support",
          desc: "Production deployment, repository handover, and continuous technical maintenance."
        }
      ]
    },
    leadForm: {
      tag: "IT Service Inquiry",
      title: "Submit Your IT Project",
      titleHighlight: "& Technical Requirements",
      subtitle: "Share your software, web, or IT service requirements below. Our technical team will review your scope and get in touch.",
      points: [
        "Strictly for IT services, web development, and software engineering",
        "Covers custom builds, integrations, upgrades, and other IT categories",
        "Direct technical consultation with clear scope and deliverables"
      ],
      consent: "Your project details and contact information remain confidential and are used solely to review your IT requirement.",
      nameLabel: "Full Name",
      namePlaceholder: "Enter your full name",
      phoneLabel: "Phone / WhatsApp Number",
      phonePlaceholder: "9876543210",
      businessLabel: "Organization / Project Name",
      businessPlaceholder: "e.g. Company Name or Project Title",
      reqLabel: "IT Service Category",
      reqSelect: "— Select IT Service Category —",
      extraLabel: "Technical Scope / Details (Optional)",
      extraPlaceholder: "e.g. Web portal, CRM modules, APIs, cloud setup, maintenance...",
      otherSpecifyLabel: "Specify Your IT Requirement",
      otherSpecifyPlaceholder: "e.g. Custom ERP, API Integration, Cloud Migration...",
      submitBtn: "Submit IT Service Inquiry",
      submitting: "Submitting IT Inquiry...",
      successTitle: "IT Inquiry Submitted Successfully!",
      successMsg: "Thank you for sharing your requirements. Our technical team will review your IT scope and connect with you shortly.",
      urgentMsg: "Need to discuss your IT requirement right away? Connect on WhatsApp:"
    },
    faq: {
      tag: "IT Services FAQ",
      title: "Frequently Asked",
      titleHighlight: "Technical Questions",
      subtitle: "Clear answers about the scope of this platform, the IT services provided, and our engineering workflow.",
      items: [
        {
          q: "What is the purpose of this project and landing page?",
          a: "This project is provided for IT services only. It showcases our software engineering capabilities, web development services, multi-module systems, and other IT service categories."
        },
        {
          q: "What types of IT solutions have you developed?",
          a: "We have developed multiple IT solutions including responsive web portals, full-stack CRM and ERP platforms, role-based admin dashboards, dynamic form systems, API integrations, and IT operations modules."
        },
        {
          q: "Do you handle other IT services beyond basic websites?",
          a: "Yes. Beyond standard websites, we cover backend APIs, database architecture, mobile application development, cloud deployment, third-party integrations, QA testing, legacy modernization, and ongoing technical support."
        },
        {
          q: "Do clients receive source code and repository access?",
          a: "Yes. Upon agreed milestone completion, clients receive clean source code, repository access, and relevant technical documentation without proprietary lock-in."
        },
        {
          q: "Can existing software or websites be upgraded and maintained?",
          a: "Yes. We provide code audits, performance optimization, bug resolution, security hardening, and feature extensions for existing web and software applications."
        },
        {
          q: "How are timelines and project scopes determined?",
          a: "Every IT project starts with a technical requirement review. Scope, architecture, milestones, and timelines are agreed transparently based on actual complexity."
        }
      ]
    },
    finalCta: {
      title: "Looking for Dedicated",
      titleHighlight: "IT Services & Software Engineering?",
      subtitle: "This project is provided for IT services only. Reach out with your technical requirements for web, software, cloud, or other IT categories.",
      primary: "Submit IT Requirement",
      secondary: "Talk on WhatsApp"
    },
    footer: {
      aboutTitle: "About ASHWeb",
      brandDesc: "This project is provided for IT services only—delivering multiple web applications, custom software systems, CRM/ERP platforms, APIs, and technical support.",
      servicesTitle: "IT Services",
      portfolioTitle: "IT Categories",
      contactTitle: "Technical Contact",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      refund: "Milestone Policy",
      privacyNote: "This project is provided for IT services only. Client project data is handled confidentially.",
      copyright: "All rights reserved. Provided exclusively for IT services & software engineering."
    }
  },

  hi: {
    nav: {
      services: "IT सर्विसेज",
      portfolio: "IT सॉल्यूशंस",
      packages: "एंगेजमेंट",
      reviews: "मानक",
      process: "प्रोसेस",
      faq: "सवाल-जवाब",
      whatsapp: "WhatsApp",
      consultation: "IT सर्विस पूछें",
      langSwitch: "English"
    },
    hero: {
      tag: "यह प्रोजेक्ट केवल IT सर्विसेज के लिए प्रदान किया गया है",
      titleLine1: "संपूर्ण",
      titleHighlight: "IT सर्विसेज और सॉफ्टवेयर",
      titleLine2: "मल्टीपल टेक्निकल डोमेन में निर्मित।",
      valuePill: "वेब पोर्टल्स • कस्टम CRM व ERP • API व क्लाउड • टेक्निकल सपोर्ट",
      subtitle: "यह प्रोजेक्ट केवल IT सर्विसेज के लिए प्रदान किया गया है। हमने विभिन्न टेक्निकल श्रेणियों के लिए कई स्केलेबल वेब एप्लिकेशन, एंटरप्राइज पोर्टल्स, इंटरनल टूल्स और कस्टम IT सॉल्यूशंस विकसित किए हैं।",
      primaryCta: "अपनी IT आवश्यकता बताएं",
      secondaryCta: "IT सॉल्यूशंस देखें",
      whatsappCta: "WhatsApp पर बात करें",
      supportingText: "केवल IT सर्विसेज, सॉफ्टवेयर इंजीनियरिंग और टेक्निकल डिलीवरी पर केंद्रित",
      badges: [
        "केवल IT सर्विसेज प्लेटफॉर्म",
        "कई IT मॉड्यूल व प्रोजेक्ट्स विकसित",
        "कस्टम वेब, ऐप व बैकएंड इंजीनियरिंग",
        "डेडिकेटेड टेक्निकल मेंटेनेंस व सपोर्ट"
      ],
      panelTitle: "ashweb / it-services-overview",
      panelBadge: "IT Services Only",
      panelMainLabel: "मुख्य IT दायरा",
      panelMainTitle: "मल्टीपल IT सॉल्यूशंस विकसित",
      panelMainSub: "वेब ऐप्स • एंटरप्राइज पोर्टल्स • API • क्लाउड व QA",
      panelCards: [
        { label: "वेब व पोर्टल्स", desc: "Next.js, React और रिस्पॉन्सिव पोर्टल्स" },
        { label: "सॉफ्टवेयर व CRM", desc: "रोल-बेस्ड वर्कफ़्लो और डैशबोर्ड" },
        { label: "API व डेटाबेस", desc: "REST API, Prisma व SQL आर्किटेक्चर" }
      ],
      floatCards: [
        { icon: "💻", title: "केवल IT सर्विसेज", detail: "डेडिकेटेड सॉफ्टवेयर व वेब डिलीवरी", tone: "blue" },
        { icon: "🧩", title: "मल्टीपल सॉल्यूशंस", detail: "CRM, ERP, पोर्टल्स व API", tone: "green" },
        { icon: "⚙️", title: "फुल-स्टैक टेक", detail: "फ्रंटएंड, बैकएंड व डेटाबेस", tone: "violet" },
        { icon: "🛡️", title: "निरंतर सपोर्ट", detail: "मेंटेनेंस, QA व डिप्लॉयमेंट", tone: "amber" }
      ],
      bottomHighlights: [
        { value: "IT Only", label: "डेडिकेटेड उद्देश्य व दायरा" },
        { value: "Multi-Domain", label: "कई सॉफ्टवेयर व वेब सॉल्यूशंस" },
        { value: "Full-Stack", label: "इंजीनियरिंग, क्लाउड व सपोर्ट" }
      ]
    },
    trustStrip: {
      notice: "यह प्रोजेक्ट केवल IT सर्विसेज के लिए है — हमारी सॉफ्टवेयर इंजीनियरिंग, वेब डेवलपमेंट और अन्य IT क्षमताओं को प्रदर्शित करने के लिए बनाया गया है।",
      pillars: [
        { value: "वेब व ऐप्स", label: "फ्रंटएंड, फुल-स्टैक और मोबाइल इंजीनियरिंग" },
        { value: "CRM व ERP", label: "कस्टम इंटरनल बिजनेस सॉफ्टवेयर" },
        { value: "API व क्लाउड", label: "बैकएंड सर्विसेज, ऑथ व डिप्लॉयमेंट" },
        { value: "IT सपोर्ट", label: "मेंटेनेंस, QA और सिस्टम अपग्रेड" }
      ],
      logosTitle: "विभिन्न IT श्रेणियां और टेक्निकल डोमेन",
      logos: [
        { name: "वेब इंजीनियरिंग", city: "फ्रंटएंड व SSR", type: "Next.js / React" },
        { name: "बैकएंड व API", city: "सर्वर आर्किटेक्चर", type: "Node.js / Fastify" },
        { name: "डेटाबेस डिजाइन", city: "स्ट्रक्चर्ड डेटा", type: "MySQL / PostgreSQL" },
        { name: "CRM व ERP सिस्टम", city: "ऑपरेशंस", type: "रोल-बेस्ड मॉड्यूल" },
        { name: "क्लाउड व DevOps", city: "होस्टिंग व CI/CD", type: "Vercel / Linux" },
        { name: "QA व मेंटेनेंस", city: "विश्वसनीयता", type: "टेस्टिंग व सपोर्ट" }
      ]
    },
    beforeAfter: {
      tag: "IT आर्किटेक्चर तुलना",
      title: "व्यवस्थित IT इंजीनियरिंग क्यों",
      titleHighlight: "बिखरे हुए टूल्स से बेहतर है",
      subtitle: "दीर्घकालिक टेक्निकल संचालन के लिए बिखरे मैन्युअल सेटअप और एकीकृत IT आर्किटेक्चर के बीच अंतर देखें।",
      recommendedBadge: "व्यवस्थित IT आर्किटेक्चर",
      ctaText: "अपनी IT आर्किटेक्चर और टेक्निकल आवश्यकताओं पर हमारी टीम से चर्चा करें",
      before: {
        badge: "बिखरे हुए सिस्टम और अस्थायी सेटअप",
        points: [
          "बिना सेंट्रलाइज्ड डेटा फ्लो के अलग-अलग शीट्स और टूल्स",
          "अव्यवस्थित कोडबेस जिसे स्केल या मेंटेन करना कठिन होता है",
          "रोल-बेस्ड एक्सेस कंट्रोल और मॉड्यूल विभाजन की कमी",
          "मैन्युअल डिप्लॉयमेंट और अनियमित एनवायरनमेंट सेटअप",
          "टेक्निकल डॉक्यूमेंटेशन, टेस्टिंग और नियमित IT सपोर्ट की कमी"
        ]
      },
      after: {
        badge: "ASHWeb एकीकृत IT सर्विसेज आर्किटेक्चर",
        points: [
          "क्लीन रिलेशनल डेटाबेस पर आधारित मॉड्यूलर वेब, CRM और पोर्टल सिस्टम",
          "स्पष्ट API कॉन्ट्रैक्ट और वैलिडेशन के साथ मेंटेनेबल फुल-स्टैक कोडबेस",
          "ग्रेन्यूलर रोल-बेस्ड एक्सेस कंट्रोल (RBAC) और डिपार्टमेंट मॉड्यूल्स",
          "सुरक्षित एनवायरनमेंट कॉन्फ़िगरेशन के साथ विश्वसनीय क्लाउड डिप्लॉयमेंट",
          "समर्पित QA जांच, वर्जन कंट्रोल और पोस्ट-लॉन्च IT मेंटेनेंस"
        ]
      }
    },
    problem: {
      tag: "IT चुनौतियां जिनका हम समाधान करते हैं",
      title: "बढ़ते संगठनों में आने वाली",
      titleHighlight: "प्रमुख टेक्निकल रुकावटें",
      subtitle: "आधुनिक टीमों को अस्थायी उपायों के बजाय भरोसेमंद सॉफ्टवेयर, सुरक्षित पोर्टल और क्लीन इंटीग्रेशन की आवश्यकता होती है।",
      items: [
        {
          icon: "Search",
          title: "पुराने और धीमे वेब सिस्टम",
          desc: "पुराने पोर्टल जो मोबाइल पर सही नहीं चलते, धीमे लोड होते हैं और कामकाज की रफ्तार रोकते हैं।"
        },
        {
          icon: "ShieldAlert",
          title: "एक्सेस कंट्रोल व सुरक्षा की कमी",
          desc: "बिना उचित ऑथेंटिकेशन और परमिशन स्कोप के इंटरनल पोर्टल डेटा सुरक्षा के लिए जोखिम पैदा करते हैं।"
        },
        {
          icon: "Clock",
          title: "मैन्युअल ऑपरेशनल वर्कफ़्लो",
          desc: "लीड्स, टास्क, अप्रूवल और रिकॉर्ड्स को अलग-अलग फाइलों में मैन्युअल संभालने से हर विभाग धीमा होता है।"
        },
        {
          icon: "MessageSquare",
          title: "API व सिस्टम इंटीग्रेशन का अभाव",
          desc: "कस्टम API ब्रिज और वेबहुक के बिना बाहरी प्लेटफॉर्म, मैसेजिंग चैनल और डेटाबेस अलग-थलग रहते हैं।"
        },
        {
          icon: "TrendingDown",
          title: "स्केल न होने वाले बिल्ड्स",
          desc: "हार्डकोडेड स्क्रिप्ट्स जो नई टीमें, विभाग या IT सर्विस मॉड्यूल जुड़ने पर काम नहीं कर पातीं।"
        },
        {
          icon: "Frown",
          title: "नियमित IT मेंटेनेंस की कमी",
          desc: "वर्जन कंट्रोल, बग ट्रैकिंग या टेक्निकल सपोर्ट के बिना चलने वाले प्रोजेक्ट्स में जल्दी एरर आने लगते हैं।"
        }
      ]
    },
    solution: {
      tag: "हमारा IT इंजीनियरिंग दृष्टिकोण",
      title: "वेब, सॉफ्टवेयर व अन्य IT श्रेणियों के लिए",
      titleHighlight: "संपूर्ण IT सर्विसेज",
      subtitle: "यह प्रोजेक्ट केवल IT सर्विसेज के लिए प्रदान किया गया है। मुख्य वेब डेवलपमेंट के साथ हम कई अन्य IT श्रेणियों और टेक्निकल मॉड्यूल्स को कवर करते हैं।",
      items: [
        {
          icon: "Palette",
          title: "कस्टम वेब व पोर्टल UI/UX",
          desc: "पब्लिक पोर्टल्स, क्लाइंट डैशबोर्ड और इंटरनल टूल्स के लिए React और Next.js आधारित रिस्पॉन्सिव इंटरफेस।"
        },
        {
          icon: "Smartphone",
          title: "क्रॉस-डिवाइस एप्लिकेशन डिजाइन",
          desc: "डेस्कटॉप, टैबलेट और मोबाइल ब्राउज़र पर एक समान और सुगम यूजर अनुभव।"
        },
        {
          icon: "MessageCircle",
          title: "API, वेबहुक व चैनल सिंक",
          desc: "आपके एप्लिकेशंस को जोड़ने वाले सुरक्षित REST API, वेबहुक हैंडलर और थर्ड-पार्टी इंटीग्रेशन।"
        },
        {
          icon: "FileText",
          title: "CRM, ERP व डिपार्टमेंट मॉड्यूल्स",
          desc: "लीड्स, टास्क, प्रोजेक्ट ट्रैकिंग, HR रिकॉर्ड्स और रोल-बेस्ड परमिशन वाला कस्टम सॉफ्टवेयर।"
        },
        {
          icon: "Search",
          title: "डेटाबेस व बैकएंड इंजीनियरिंग",
          desc: "नॉर्मलाइज्ड रिलेशनल स्कीमा, Prisma ORM वर्कफ़्लो, इनपुट वैलिडेशन और ऑडिट लॉग्स।"
        },
        {
          icon: "Zap",
          title: "डिप्लॉयमेंट, QA व IT सपोर्ट",
          desc: "Git वर्कफ़्लो, स्टेजिंग जांच, क्लाउड होस्टिंग सेटअप, मॉनिटरिंग और निरंतर टेक्निकल मेंटेनेंस।"
        }
      ]
    },
    services: {
      tag: "IT सर्विसेज व अन्य IT श्रेणियां",
      title: "केवल IT सर्विसेज के लिए —",
      titleHighlight: "मल्टीपल टेक्निकल सेवाएं",
      subtitle: "मुख्य वेब इंजीनियरिंग से लेकर विशेष IT इंफ्रास्ट्रक्चर, सॉफ्टवेयर मॉड्यूल और टेक्निकल सपोर्ट तक।",
      items: [
        "कस्टम वेब एप्लिकेशन डेवलपमेंट",
        "एंटरप्राइज CRM व ERP सॉफ्टवेयर सिस्टम",
        "फ्रंटएंड इंजीनियरिंग (React व Next.js)",
        "बैकएंड API व माइक्रोसर्विस आर्किटेक्चर",
        "डेटाबेस डिजाइन व माइग्रेशन (SQL / Prisma)",
        "रोल-बेस्ड एक्सेस व एडमिन कंसोल",
        "मोबाइल ऐप डेवलपमेंट (Android व iOS)",
        "क्लाउड होस्टिंग, CI/CD व सर्वर सेटअप",
        "थर्ड-पार्टी API व पेमेंट इंटीग्रेशन",
        "IT प्रोजेक्ट व स्प्रिंट मैनेजमेंट टूल्स",
        "QA टेस्टिंग, बग ट्रैकिंग व कोड ऑडिट",
        "पुराने सॉफ्टवेयर का अपग्रेड व मेंटेनेंस",
        "टेक्निकल डॉक्यूमेंटेशन व API स्पेक्स",
        "ऑटोमेटेड वर्कफ़्लो व नोटिफिकेशन सिस्टम",
        "वेबसाइट सुरक्षा, SSL व हार्डनिंग",
        "डेडिकेटेड IT हेल्पडेस्क व टेक्निकल सपोर्ट"
      ]
    },
    portfolio: {
      tag: "मल्टीपल IT सॉल्यूशंस विकसित",
      title: "हमारे द्वारा विकसित किए गए",
      titleHighlight: "मल्टीपल IT प्रोजेक्ट्स व सिस्टम",
      subtitle: "विभिन्न टेक्निकल श्रेणियों में तैयार किए गए सॉफ्टवेयर सिस्टम, वेब पोर्टल और IT सर्विस मॉड्यूल्स के उदाहरण।",
      ctaLabel: "ऐसा IT सॉल्यूशन बनवाएं",
      items: [
        {
          client: "मल्टी-मॉड्यूल CRM सूट",
          category: "एंटरप्राइज सॉफ्टवेयर",
          city: "वेब व API प्लेटफॉर्म",
          title: "रोल-बेस्ड लीड, टास्क और डिपार्टमेंट मैनेजमेंट प्लेटफॉर्म",
          result: "एकीकृत CRM, HR और IT विभाग वर्कफ़्लो",
          metric: "डायनामिक RBAC, ऑडिट लॉग और मल्टी-मॉड्यूल आर्किटेक्चर",
          gradient: "from-blue-600 via-indigo-600 to-slate-800",
          emoji: "🧩",
          tags: ["Next.js", "REST API", "Role Permissions"]
        },
        {
          client: "IT डिलीवरी व ट्रैकिंग पोर्टल",
          category: "IT ऑपरेशंस",
          city: "इंटरनल इंजीनियरिंग",
          title: "प्रोजेक्ट, स्प्रिंट, बग ट्रैकिंग और रिलीज वर्कस्पेस",
          result: "24 व्यवस्थित IT सब-मॉड्यूल समर्थित",
          metric: "प्रोजेक्ट्स, स्प्रिंट्स, बग्स, QA, रेपो और डिप्लॉयमेंट",
          gradient: "from-cyan-500 via-blue-600 to-indigo-700",
          emoji: "⚙️",
          tags: ["Sprint Tracking", "Bug & QA Logs", "Release Control"]
        },
        {
          client: "डायनामिक कंटेंट व CMS इंजन",
          category: "वेब प्लेटफॉर्म",
          city: "फुल-स्टैक वेब",
          title: "एडमिन-नियंत्रित लैंडिंग और पोर्टफोलियो मैनेजमेंट सिस्टम",
          result: "डेटाबेस आधारित पब्लिक कंटेंट और मीडिया सिंक",
          metric: "मीडिया अपलोड, डायनामिक कैटेगरी और फॉर्म राउटिंग",
          gradient: "from-emerald-500 via-teal-600 to-cyan-600",
          emoji: "🌐",
          tags: ["Dynamic Forms", "Media Management", "CMS API"]
        },
        {
          client: "इंस्टीट्यूशनल व EdTech पोर्टल्स",
          category: "एजुकेशन IT",
          city: "कस्टम सॉफ्टवेयर",
          title: "कॉलेज / एकेडमी ERP और स्टूडेंट इन्क्वायरी पोर्टल",
          result: "केंद्रीकृत एडमिशन, कोर्स और रिकॉर्ड वर्कफ़्लो",
          metric: "स्ट्रक्चर्ड डेटा स्कीमा और ऑटोमेटेड नोटिफिकेशन",
          gradient: "from-purple-600 via-indigo-600 to-pink-600",
          emoji: "🎓",
          tags: ["ERP Modules", "Portal Auth", "Structured DB"]
        },
        {
          client: "ई-कॉमर्स व बिलिंग सिस्टम",
          category: "कॉमर्स IT",
          city: "वेब व पेमेंट्स",
          title: "प्रोडक्ट कैटलॉग, ऑर्डर फ्लो और पेमेंट गेटवे इंटीग्रेशन",
          result: "API-आधारित चेकआउट, इनवॉइस और ऑर्डर ट्रैकिंग",
          metric: "वेबहुक वेरिफिकेशन और इन्वेंटरी मैनेजमेंट",
          gradient: "from-orange-500 via-amber-500 to-red-500",
          emoji: "💳",
          tags: ["Payment APIs", "Order System", "Responsive UI"]
        },
        {
          client: "API व ऑटोमेशन कनेक्टर्स",
          category: "अन्य IT सर्विसेज",
          city: "क्लाउड व इंटीग्रेशन",
          title: "Meta लीड सिंक, WhatsApp और वेबहुक इंटीग्रेशन लेयर",
          result: "ऑटोमेटेड क्रॉस-प्लेटफॉर्म डेटा सिंक्रोनाइजेशन",
          metric: "सुरक्षित टोकन हैंडलिंग और विश्वसनीय इवेंट सिंक",
          gradient: "from-rose-500 via-pink-600 to-orange-500",
          emoji: "🔗",
          tags: ["Webhooks", "API Integration", "Automation"]
        }
      ]
    },
    packages: {
      tag: "IT एंगेजमेंट मॉडल्स",
      title: "लचीले IT सर्विस",
      titleHighlight: "एंगेजमेंट व डिलीवरी मॉडल्स",
      subtitle: "यह प्रोजेक्ट केवल IT सर्विसेज के लिए है। अपनी टेक्निकल आवश्यकता के अनुसार डिलीवरी मॉडल चुनें।",
      disclaimer: "प्रोजेक्ट का स्कोप, आर्किटेक्चर और डिलीवरी शेड्यूल टेक्निकल समीक्षा के बाद तय किया जाता है।",
      popularBadge: "सर्वाधिक उपयुक्त",
      ctaPrefix: "जानकारी लें:",
      items: [
        {
          name: "वेब व पोर्टल इंजीनियरिंग",
          tier: "फ्रंटएंड व पब्लिक पोर्टल्स",
          price: "कस्टम स्कोप",
          suffix: "प्रोजेक्ट आधारित",
          popular: false,
          suitable: "कस्टम बिजनेस वेबसाइट, सर्विस पोर्टल और रिस्पॉन्सिव वेब इंटरफेस के लिए उपयुक्त।",
          deliveryTime: "स्कोप आधारित शेड्यूल",
          features: [
            "आधुनिक Next.js / React रिस्पॉन्सिव फ्रंटएंड",
            "क्लीन कंपोनेंट आर्किटेक्चर और बहुभाषी सपोर्ट",
            "स्ट्रक्चर्ड इन्क्वायरी व डायनामिक कैटेगरी फॉर्म्स",
            "टेक्निकल SEO, मेटाडेटा और क्लीन राउटिंग",
            "SSL, डोमेन सेटअप और क्लाउड डिप्लॉयमेंट",
            "पूर्ण सोर्स कोड और रिपॉजिटरी हैंडओवर"
          ]
        },
        {
          name: "फुल-स्टैक सॉफ्टवेयर व CRM/ERP",
          tier: "कस्टम IT प्लेटफॉर्म्स",
          price: "माइलस्टोन स्कोप",
          suffix: "एंड-टू-एंड बिल्ड",
          popular: true,
          suitable: "उन संगठनों के लिए जिन्हें कस्टम डैशबोर्ड, डेटाबेस, API और मल्टी-डिपार्टमेंट वर्कफ़्लो चाहिए।",
          deliveryTime: "स्प्रिंट आधारित डिलीवरी",
          features: [
            "फुल-स्टैक फ्रंटएंड, बैकएंड API और SQL डेटाबेस",
            "रोल-बेस्ड एक्सेस कंट्रोल (RBAC) व ऑथ सुरक्षा",
            "डिपार्टमेंट मॉड्यूल्स (CRM, IT, HR, टास्क, एनालिटिक्स)",
            "थर्ड-पार्टी API, वेबहुक व पेमेंट इंटीग्रेशन",
            "एडमिन कंट्रोल, ऑडिट लॉग्स और वैलिडेशन",
            "स्टेजिंग QA टेस्टिंग व प्रोडक्शन डिप्लॉयमेंट"
          ]
        },
        {
          name: "अन्य IT सर्विसेज व रिटेनर",
          tier: "क्लाउड, QA व सपोर्ट",
          price: "फ्लेक्सिबल प्लान",
          suffix: "निरंतर IT केयर",
          popular: false,
          suitable: "नियमित मेंटेनेंस, सिस्टम अपग्रेड, क्लाउड DevOps, बग फिक्स और टेक्निकल सपोर्ट के लिए।",
          deliveryTime: "निरंतर सपोर्ट",
          features: [
            "पुराने कोडबेस का सुधार और स्पीड अपग्रेड",
            "बग फिक्सिंग, QA वेरिफिकेशन व सुरक्षा पैच",
            "डेटाबेस ऑप्टिमाइजेशन और बैकअप वर्कफ़्लो",
            "सर्वर मॉनिटरिंग और CI/CD पाइपलाइन प्रबंधन",
            "API डॉक्यूमेंटेशन और टेक्निकल गाइड्स",
            "समर्पित इंजीनियरिंग और हेल्पडेस्क सहायता"
          ]
        }
      ]
    },
    testimonials: {
      tag: "IT डिलीवरी मानक",
      title: "हर IT सॉल्यूशन के पीछे",
      titleHighlight: "हमारी इंजीनियरिंग गुणवत्ता",
      subtitle: "बढ़ा-चढ़ाकर किए गए दावों के बजाय हम क्लीन इंजीनियरिंग, सुरक्षा, मेंटेनेंस और पारदर्शी IT डिलीवरी पर ध्यान देते हैं।",
      ratingText: "केवल IT सर्विसेज, सॉफ्टवेयर इंजीनियरिंग और टेक्निकल सपोर्ट के लिए समर्पित",
      items: [
        {
          quote: "हर मॉड्यूल को UI कंपोनेंट्स, API वैलिडेशन और रिलेशनल डेटाबेस मॉडल्स के साफ विभाजन के साथ बनाया जाता है ताकि सिस्टम आसानी से स्केल हो सके।",
          author: "मॉड्यूलर आर्किटेक्चर",
          designation: "मेंटेनेबल फुल-स्टैक कोडबेस",
          city: "इंजीनियरिंग मानक",
          rating: 5,
          verified: "कोड क्वालिटी"
        },
        {
          quote: "हर पोर्टल और सॉफ्टवेयर प्लेटफॉर्म की नींव में ऑथेंटिकेशन, रोल-बेस्ड परमिशन, इनपुट वैलिडेशन और सुरक्षित कॉन्फ़िगरेशन शामिल होता है।",
          author: "सिक्योरिटी व RBAC",
          designation: "सुरक्षित मल्टी-यूजर एक्सेस",
          city: "प्लेटफॉर्म सुरक्षा",
          rating: 5,
          verified: "एक्सेस कंट्रोल"
        },
        {
          quote: "हमने वेब पोर्टल्स, CRM/ERP वर्कफ़्लो, डायनामिक फॉर्म्स और API इंटीग्रेशन सहित कई सॉल्यूशंस विकसित किए हैं जो हर IT श्रेणी के अनुकूल हैं।",
          author: "मल्टी-डोमेन डिलीवरी",
          designation: "वेब, सॉफ्टवेयर व अन्य IT सर्विसेज",
          city: "व्यापक टेक स्टैक",
          rating: 5,
          verified: "मल्टीपल प्रोजेक्ट्स"
        },
        {
          quote: "रिक्वायरमेंट एनालिसिस और डेटाबेस मॉडलिंग से लेकर QA जांच, डिप्लॉयमेंट और पोस्ट-लॉन्च मेंटेनेंस तक हर चरण स्पष्ट और डॉक्यूमेंटेड रहता है।",
          author: "लाइफसाइकिल सपोर्ट",
          designation: "QA, डिप्लॉयमेंट व मेंटेनेंस",
          city: "एंड-टू-एंड IT",
          rating: 5,
          verified: "पूर्ण सपोर्ट"
        }
      ]
    },
    process: {
      tag: "IT डिलीवरी वर्कफ़्लो",
      title: "व्यवस्थित सॉफ्टवेयर और",
      titleHighlight: "IT सर्विस डिलीवरी प्रोसेस",
      subtitle: "टेक्निकल डिस्कवरी से लेकर डिप्लॉयमेंट और निरंतर मेंटेनेंस तक स्पष्ट इंजीनियरिंग प्रक्रिया।",
      steps: [
        {
          title: "1. रिक्वायरमेंट एनालिसिस",
          desc: "हम आपके टेक्निकल लक्ष्य, यूजर रोल्स, इंटीग्रेशन और IT श्रेणी के दायरे को समझते हैं।"
        },
        {
          title: "2. आर्किटेक्चर व स्कोप",
          desc: "डेटाबेस स्कीमा, API एंडपॉइंट्स, UI फ्लो और माइलस्टोन डिलीवरेबल्स तय किए जाते हैं।"
        },
        {
          title: "3. UI/UX व प्रोटोटाइप",
          desc: "डेस्कटॉप, टैबलेट और मोबाइल के लिए क्लीन व रिस्पॉन्सिव इंटरफेस तैयार किए जाते हैं।"
        },
        {
          title: "4. इंजीनियरिंग व QA",
          desc: "वैलिडेशन, परमिशन चेक्स और फंक्शनल टेस्टिंग के साथ फुल-स्टैक डेवलपमेंट।"
        },
        {
          title: "5. लॉन्च व IT सपोर्ट",
          desc: "प्रोडक्शन डिप्लॉयमेंट, कोड रिपॉजिटरी हैंडओवर और निरंतर टेक्निकल मेंटेनेंस।"
        }
      ]
    },
    leadForm: {
      tag: "IT सर्विस इन्क्वायरी",
      title: "अपना IT प्रोजेक्ट और",
      titleHighlight: "टेक्निकल आवश्यकता साझा करें",
      subtitle: "नीचे अपनी सॉफ्टवेयर, वेब या IT सर्विस की आवश्यकता दर्ज करें। हमारी टेक्निकल टीम आपके स्कोप की समीक्षा कर संपर्क करेगी।",
      points: [
        "केवल IT सर्विसेज, वेब डेवलपमेंट और सॉफ्टवेयर इंजीनियरिंग के लिए",
        "कस्टम बिल्ड्स, इंटीग्रेशन, अपग्रेड और अन्य IT श्रेणियां शामिल",
        "स्पष्ट स्कोप और डिलीवरेबल्स के साथ सीधा टेक्निकल परामर्श"
      ],
      consent: "आपके प्रोजेक्ट की जानकारी गोपनीय रखी जाती है और इसका उपयोग केवल आपकी IT आवश्यकता की समीक्षा के लिए किया जाता है।",
      nameLabel: "पूरा नाम",
      namePlaceholder: "अपना पूरा नाम लिखें",
      phoneLabel: "मोबाइल / WhatsApp नंबर",
      phonePlaceholder: "9876543210",
      businessLabel: "संस्था / प्रोजेक्ट का नाम",
      businessPlaceholder: "उदा. कंपनी या प्रोजेक्ट का नाम",
      reqLabel: "IT सर्विस श्रेणी",
      reqSelect: "— IT सर्विस श्रेणी चुनें —",
      extraLabel: "टेक्निकल विवरण (वैकल्पिक)",
      extraPlaceholder: "उदा. वेब पोर्टल, CRM मॉड्यूल्स, API, क्लाउड सेटअप, मेंटेनेंस...",
      otherSpecifyLabel: "अपनी IT आवश्यकता लिखें",
      otherSpecifyPlaceholder: "उदा. कस्टम ERP, API इंटीग्रेशन, क्लाउड माइग्रेशन...",
      submitBtn: "IT सर्विस इन्क्वायरी सबमिट करें",
      submitting: "IT इन्क्वायरी सबमिट हो रही है...",
      successTitle: "IT इन्क्वायरी सफलतापूर्वक प्राप्त हुई!",
      successMsg: "अपनी आवश्यकता साझा करने के लिए धन्यवाद। हमारी टेक्निकल टीम जल्द ही आपसे संपर्क करेगी।",
      urgentMsg: "तुरंत अपनी IT आवश्यकता पर बात करने के लिए WhatsApp पर संपर्क करें:"
    },
    faq: {
      tag: "IT सर्विसेज FAQ",
      title: "अक्सर पूछे जाने वाले",
      titleHighlight: "टेक्निकल सवाल",
      subtitle: "इस प्लेटफॉर्म के उद्देश्य, उपलब्ध IT सर्विसेज और हमारी इंजीनियरिंग प्रक्रिया से जुड़े स्पष्ट उत्तर।",
      items: [
        {
          q: "इस प्रोजेक्ट और लैंडिंग पेज का उद्देश्य क्या है?",
          a: "यह प्रोजेक्ट केवल IT सर्विसेज के लिए प्रदान किया गया है। यह हमारी सॉफ्टवेयर इंजीनियरिंग क्षमताओं, वेब डेवलपमेंट, मल्टी-मॉड्यूल सिस्टम और अन्य IT सर्विस श्रेणियों को दर्शाता है।"
        },
        {
          q: "आपने किस प्रकार के IT सॉल्यूशंस विकसित किए हैं?",
          a: "हमने रिस्पॉन्सिव वेब पोर्टल्स, फुल-स्टैक CRM और ERP प्लेटफॉर्म, रोल-बेस्ड एडमिन डैशबोर्ड, डायनामिक फॉर्म सिस्टम, API इंटीग्रेशन और IT ऑपरेशंस मॉड्यूल्स सहित कई सॉल्यूशंस विकसित किए हैं।"
        },
        {
          q: "क्या आप बेसिक वेबसाइट के अलावा अन्य IT सर्विसेज भी देते हैं?",
          a: "जी हाँ। वेबसाइट के अलावा हम बैकएंड API, डेटाबेस आर्किटेक्चर, मोबाइल ऐप डेवलपमेंट, क्लाउड डिप्लॉयमेंट, थर्ड-पार्टी इंटीग्रेशन, QA टेस्टिंग, पुराने सिस्टम का अपग्रेड और निरंतर टेक्निकल सपोर्ट प्रदान करते हैं।"
        },
        {
          q: "क्या क्लाइंट को सोर्स कोड और रिपॉजिटरी का एक्सेस मिलता है?",
          a: "जी हाँ। तय माइलस्टोन पूरा होने पर क्लाइंट को क्लीन सोर्स कोड, रिपॉजिटरी एक्सेस और आवश्यक टेक्निकल डॉक्यूमेंटेशन प्रदान किया जाता है।"
        },
        {
          q: "क्या मौजूदा सॉफ्टवेयर या वेबसाइट को अपग्रेड और मेंटेन किया जा सकता है?",
          a: "जी हाँ। हम मौजूदा वेब और सॉफ्टवेयर एप्लिकेशंस के लिए कोड ऑडिट, परफॉर्मेंस सुधार, बग फिक्स, सुरक्षा अपडेट और नए फीचर्स जोड़ने की सुविधा देते हैं।"
        },
        {
          q: "प्रोजेक्ट की समयसीमा और स्कोप कैसे तय होता है?",
          a: "हर IT प्रोजेक्ट की शुरुआत टेक्निकल समीक्षा से होती है। वास्तविक जटिलता के आधार पर स्कोप, आर्किटेक्चर, माइलस्टोन और समयसीमा पारदर्शी रूप से तय की जाती है।"
        }
      ]
    },
    finalCta: {
      title: "क्या आपको समर्पित",
      titleHighlight: "IT सर्विसेज और सॉफ्टवेयर इंजीनियरिंग चाहिए?",
      subtitle: "यह प्रोजेक्ट केवल IT सर्विसेज के लिए प्रदान किया गया है। वेब, सॉफ्टवेयर, क्लाउड या अन्य IT श्रेणियों के लिए अपनी आवश्यकता साझा करें।",
      primary: "IT आवश्यकता सबमिट करें",
      secondary: "WhatsApp पर बात करें"
    },
    footer: {
      aboutTitle: "ASHWeb के बारे में",
      brandDesc: "यह प्रोजेक्ट केवल IT सर्विसेज के लिए प्रदान किया गया है — कई वेब एप्लिकेशन, कस्टम सॉफ्टवेयर सिस्टम, CRM/ERP प्लेटफॉर्म, API और टेक्निकल सपोर्ट प्रदान करता है।",
      servicesTitle: "IT सर्विसेज",
      portfolioTitle: "IT श्रेणियां",
      contactTitle: "टेक्निकल संपर्क",
      privacy: "प्राइवेसी पॉलिसी",
      terms: "सेवा की शर्तें",
      refund: "माइलस्टोन पॉलिसी",
      privacyNote: "यह प्रोजेक्ट केवल IT सर्विसेज के लिए है। क्लाइंट के प्रोजेक्ट की जानकारी गोपनीय रखी जाती है।",
      copyright: "सर्वाधिकार सुरक्षित। केवल IT सर्विसेज व सॉफ्टवेयर इंजीनियरिंग के लिए समर्पित।"
    }
  }
};

export const projectTypeOptions = {
  en: [
    "Custom Web Application / Portal",
    "CRM / ERP / Enterprise Software",
    "Backend API & Database Engineering",
    "Mobile App Development (Android / iOS)",
    "Cloud, DevOps & Server Setup",
    "Third-Party API & Webhook Integration",
    "QA Testing, Code Audit & Maintenance",
    "Other IT Services & Support"
  ],
  hi: [
    "कस्टम वेब एप्लिकेशन / पोर्टल",
    "CRM / ERP / एंटरप्राइज सॉफ्टवेयर",
    "बैकएंड API व डेटाबेस इंजीनियरिंग",
    "मोबाइल ऐप डेवलपमेंट (Android / iOS)",
    "क्लाउड, DevOps व सर्वर सेटअप",
    "थर्ड-पार्टी API व वेबहुक इंटीग्रेशन",
    "QA टेस्टिंग, कोड ऑडिट व मेंटेनेंस",
    "अन्य IT सर्विसेज व टेक्निकल सपोर्ट"
  ]
};

export const requirements = {
  en: [
    "Custom Web Application / Portal",
    "Enterprise Software / CRM / ERP",
    "Backend API & Cloud Architecture",
    "Mobile App Development",
    "QA, Maintenance & Technical Support",
    "Other IT Services Consultation"
  ],
  hi: [
    "कस्टम वेब एप्लिकेशन / पोर्टल",
    "एंटरप्राइज सॉफ्टवेयर / CRM / ERP",
    "बैकएंड API व क्लाउड आर्किटेक्चर",
    "मोबाइल ऐप डेवलपमेंट",
    "QA, मेंटेनेंस व टेक्निकल सपोर्ट",
    "अन्य IT सर्विसेज परामर्श"
  ]
};
