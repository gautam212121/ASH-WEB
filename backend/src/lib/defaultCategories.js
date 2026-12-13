const crypto = require('node:crypto');

const DEFAULT_LEAD_CATEGORIES = [
  {
    name: 'Web Services',
    slug: 'web_services',
    description: 'Website development, custom web apps, SaaS portals, SEO, and maintenance leads',
    icon: 'landing',
    color: '#2563eb',
    sortOrder: 1,
    isSystem: true,
    subTypes: [
      { key: 'website', label: 'Business Website' },
      { key: 'webapp', label: 'Web App / CRM / Portal' },
      { key: 'seo_maintenance', label: 'SEO & Maintenance' }
    ],
    fieldsSchema: [
      {
        key: 'serviceType',
        label: 'Service Requirement',
        type: 'select',
        options: ['Business Website', 'Landing Page', 'Custom Web App', 'CRM / Portal', 'SEO & Support'],
        required: true
      },
      {
        key: 'budgetRange',
        label: 'Estimated Budget',
        type: 'select',
        options: ['Under ₹15,000', '₹15,000 - ₹35,000', '₹35,000 - ₹75,000', '₹75,000+']
      },
      {
        key: 'timeline',
        label: 'Launch Timeline',
        type: 'select',
        options: ['Immediate', '1-2 Weeks', '1 Month', 'Flexible']
      },
      {
        key: 'existingWebsite',
        label: 'Existing / Reference URL',
        type: 'text',
        placeholder: 'https://example.com'
      }
    ],
    pipelineStages: ['new', 'contacted', 'qualified', 'negotiation', 'won', 'lost']
  },
  {
    name: 'E-Commerce',
    slug: 'ecommerce',
    description: 'Online store setup, Shopify/WooCommerce, custom D2C storefronts, and e-commerce growth leads',
    icon: 'campaigns',
    color: '#7c3aed',
    sortOrder: 2,
    isSystem: true,
    subTypes: [
      { key: 'new_store', label: 'New Online Store' },
      { key: 'shopify_woo', label: 'Shopify / WooCommerce' },
      { key: 'custom_ecom', label: 'Custom E-Commerce Store' },
      { key: 'ecom_marketing', label: 'Store Growth & Meta Ads' }
    ],
    fieldsSchema: [
      {
        key: 'storePlatform',
        label: 'Preferred Platform',
        type: 'select',
        options: ['Shopify', 'WooCommerce', 'Custom Next.js Store', 'Not Decided'],
        required: true
      },
      {
        key: 'productNiche',
        label: 'Product Niche / Industry',
        type: 'text',
        placeholder: 'Fashion, Beauty, Electronics, Food...'
      },
      {
        key: 'skuCount',
        label: 'Approx. Product Count',
        type: 'select',
        options: ['1 - 50', '51 - 250', '251 - 1,000', '1,000+']
      },
      {
        key: 'paymentShipping',
        label: 'Payment & Courier Setup',
        type: 'select',
        options: ['Razorpay + Shiprocket', 'Cashfree + Delhivery', 'Custom / Need Guidance']
      }
    ],
    pipelineStages: ['new', 'contacted', 'qualified', 'negotiation', 'won', 'lost']
  },
  {
    name: 'TutorConnect',
    slug: 'tutorconnect',
    description: 'Students (Class 1st to 12th) looking for tutors and Teachers/Tutors joining TutorConnect',
    icon: 'leads',
    color: '#059669',
    sortOrder: 3,
    isSystem: true,
    subTypes: [
      { key: 'student', label: 'Student (Class 1 to 12)' },
      { key: 'teacher', label: 'Teacher / Tutor' }
    ],
    fieldsSchema: [
      {
        key: 'studentClass',
        label: 'Class (1st to 12th)',
        type: 'select',
        options: [
          'Class 1', 'Class 2', 'Class 3', 'Class 4',
          'Class 5', 'Class 6', 'Class 7', 'Class 8',
          'Class 9', 'Class 10', 'Class 11', 'Class 12'
        ],
        required: true,
        appliesToSubType: 'student'
      },
      {
        key: 'board',
        label: 'Education Board',
        type: 'select',
        options: ['CBSE', 'ICSE', 'State Board', 'IB / IGCSE', 'Other'],
        required: true,
        appliesToSubType: 'student'
      },
      {
        key: 'subjects',
        label: 'Subjects Needed',
        type: 'text',
        placeholder: 'Maths, Science, Physics, English...',
        appliesToSubType: 'student'
      },
      {
        key: 'tuitionMode',
        label: 'Tuition Mode',
        type: 'select',
        options: ['Home Tuition', 'Online 1-on-1', 'Coaching Batch'],
        appliesToSubType: 'student'
      },
      {
        key: 'parentName',
        label: 'Parent / Guardian Name',
        type: 'text',
        placeholder: 'Parent full name',
        appliesToSubType: 'student'
      },
      {
        key: 'qualification',
        label: 'Highest Qualification',
        type: 'text',
        placeholder: 'B.Sc, M.Sc, B.Ed, B.Tech...',
        required: true,
        appliesToSubType: 'teacher'
      },
      {
        key: 'classesTaught',
        label: 'Classes Taught',
        type: 'select',
        options: ['Class 1 - 5', 'Class 6 - 8', 'Class 9 - 10', 'Class 11 - 12', 'All Classes (1 - 12)'],
        required: true,
        appliesToSubType: 'teacher'
      },
      {
        key: 'teachingSubjects',
        label: 'Subjects Expertise',
        type: 'text',
        placeholder: 'Physics, Maths, Chemistry...',
        appliesToSubType: 'teacher'
      },
      {
        key: 'teachingMode',
        label: 'Teaching Mode',
        type: 'select',
        options: ['Online', 'Home Visit / Offline', 'Both Online & Offline'],
        appliesToSubType: 'teacher'
      },
      {
        key: 'experienceYears',
        label: 'Experience (Years)',
        type: 'number',
        placeholder: 'e.g. 4',
        appliesToSubType: 'teacher'
      },
      {
        key: 'cityArea',
        label: 'City & Locality',
        type: 'text',
        placeholder: 'e.g. Sector 62, Noida'
      }
    ],
    pipelineStages: ['new', 'contacted', 'qualified', 'negotiation', 'won', 'lost']
  }
];

function buildDefaultFieldMapping(categorySlug) {
  const base = {
    full_name: 'name',
    name: 'name',
    phone_number: 'phone',
    phone: 'phone',
    email: 'email',
    company_name: 'company',
    city: 'categoryData.cityArea'
  };
  if (categorySlug === 'web_services') {
    return {
      ...base,
      service_type: 'categoryData.serviceType',
      budget: 'categoryData.budgetRange',
      timeline: 'categoryData.timeline',
      website: 'categoryData.existingWebsite'
    };
  }
  if (categorySlug === 'ecommerce') {
    return {
      ...base,
      platform: 'categoryData.storePlatform',
      product_niche: 'categoryData.productNiche',
      product_count: 'categoryData.skuCount',
      payment_shipping: 'categoryData.paymentShipping'
    };
  }
  if (categorySlug === 'tutorconnect') {
    return {
      ...base,
      role_type: 'subType',
      class: 'categoryData.studentClass',
      grade: 'categoryData.studentClass',
      board: 'categoryData.board',
      subjects: 'categoryData.subjects',
      tuition_mode: 'categoryData.tuitionMode',
      parent_name: 'categoryData.parentName',
      qualification: 'categoryData.qualification',
      classes_taught: 'categoryData.classesTaught',
      experience: 'categoryData.experienceYears'
    };
  }
  return base;
}

async function ensureDefaultCategoriesAndMeta(prismaClient, organizationId) {
  if (!organizationId) return { categories: [], metaConnections: [] };

  let categories = await prismaClient.leadCategory.findMany({
    where: { organizationId },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }]
  });

  if (categories.length === 0) {
    for (const def of DEFAULT_LEAD_CATEGORIES) {
      await prismaClient.leadCategory.upsert({
        where: {
          organizationId_slug: {
            organizationId,
            slug: def.slug
          }
        },
        update: {},
        create: {
          organizationId,
          name: def.name,
          slug: def.slug,
          description: def.description,
          icon: def.icon,
          color: def.color,
          subTypes: def.subTypes,
          fieldsSchema: def.fieldsSchema,
          pipelineStages: def.pipelineStages,
          isSystem: def.isSystem,
          isActive: true,
          sortOrder: def.sortOrder
        }
      });
    }
    categories = await prismaClient.leadCategory.findMany({
      where: { organizationId },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }]
    });
  }

  let metaConnections = await prismaClient.metaConnection.findMany({
    where: { organizationId },
    orderBy: [{ slotNumber: 'asc' }, { createdAt: 'asc' }]
  });

  if (metaConnections.length === 0) {
    const categoryBySlug = new Map(categories.map(c => [c.slug, c]));
    const starterSlots = [
      {
        slotNumber: 1,
        name: 'Meta ID #1 — Web Services',
        slug: 'web_services',
        defaultSubType: 'website',
        formIds: [{ formId: '', formName: 'Web Services Lead Form', subType: 'website' }]
      },
      {
        slotNumber: 2,
        name: 'Meta ID #2 — E-Commerce',
        slug: 'ecommerce',
        defaultSubType: 'new_store',
        formIds: [{ formId: '', formName: 'E-Commerce Store Form', subType: 'new_store' }]
      },
      {
        slotNumber: 3,
        name: 'Meta ID #3 — TutorConnect (Students 1-12 & Teachers)',
        slug: 'tutorconnect',
        defaultSubType: 'student',
        formIds: [
          { formId: '', formName: 'TutorConnect Student Form (Class 1-12)', subType: 'student' },
          { formId: '', formName: 'TutorConnect Teacher Form', subType: 'teacher' }
        ]
      }
    ];

    for (const slot of starterSlots) {
      const cat = categoryBySlug.get(slot.slug);
      await prismaClient.metaConnection.create({
        data: {
          organizationId,
          slotNumber: slot.slotNumber,
          name: slot.name,
          categoryId: cat?.id || null,
          defaultSubType: slot.defaultSubType,
          formIds: slot.formIds,
          verifyToken: `meta_verify_${crypto.randomBytes(8).toString('hex')}`,
          fieldMapping: buildDefaultFieldMapping(slot.slug),
          status: 'draft'
        }
      });
    }

    metaConnections = await prismaClient.metaConnection.findMany({
      where: { organizationId },
      orderBy: [{ slotNumber: 'asc' }, { createdAt: 'asc' }]
    });
  }

  return { categories, metaConnections };
}

module.exports = {
  DEFAULT_LEAD_CATEGORIES,
  buildDefaultFieldMapping,
  ensureDefaultCategoriesAndMeta
};
