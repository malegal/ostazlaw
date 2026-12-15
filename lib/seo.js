// مصدر Schema موحد للمكتب؛ يُستخدم في التخطيط العام حتى تبقى بيانات الاسم والعنوان متسقة.
export const SITE_URL = 'https://jadelrablaw.vercel.app';
// الاسم المعتمد للمكتب: مطابق لواجهة الموقع (الهيدر) ولخانة الاسم في خرائط جوجل.
export const SITE_NAME = 'مكتب جاد الرب للمحاماة';
export const SITE_LEGAL_NAME = 'مكتب جاد الرب للمحاماة والاستشارات القانونية';
export const FOUNDER_NAME = 'محمود عبد الحميد جاد الرب';
// الصيغ الأخرى المقبولة للاسم نفسه (تدخل في alternateName فقط، لا في name).
export const SITE_ALTERNATE_NAMES = [
  SITE_LEGAL_NAME,
  `${SITE_NAME} - ${FOUNDER_NAME}`,
  'JAD ELRAB',
];
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export function absoluteUrl(value, fallback = OG_IMAGE) {
  if (!value) return fallback;
  try {
    return new URL(value, SITE_URL).toString();
  } catch {
    return fallback;
  }
}

export const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LegalService',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  founder: { '@id': `${SITE_URL}/#founder` },
  description: 'مكتب محاماة مصري مقره أسوان، يقدم الاستشارات والتمثيل القانوني وصياغة العقود للأفراد والشركات والمستثمرين في أسوان ومختلف محافظات مصر.',
  url: `${SITE_URL}/`,
  image: OG_IMAGE,
  logo: `${SITE_URL}/icon-512.png`,
  hasMap: 'https://maps.google.com/maps?cid=12356417319018489130',
  telephone: '+201101076000',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+201101076000',
    contactType: 'customer service',
    url: `${SITE_URL}/contact`,
    availableLanguage: ['Arabic', 'English'],
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 24.084838,
    longitude: 32.8924,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday'],
      opens: '11:00',
      closes: '21:00',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Thursday'],
      opens: '11:00',
      closes: '17:00',
    },
  ],
  address: {
    '@type': 'PostalAddress',
    // الاسم الرسمي للشارع هو الأساس (يطابق خرائط جوجل)، والاسم الشائع بين قوسين.
    streetAddress: 'شارع الدكتور محمد ياسين عليان (المعروف بشارع كسر الحجر)، أمام مجمع المحاكم',
    addressLocality: 'أسوان',
    addressCountry: 'EG',
  },
  areaServed: [
    { '@type': 'City', name: 'أسوان' },
    { '@type': 'Country', name: 'مصر' },
  ],
  knowsAbout: [
    'الطعن بالنقض',
    'القضاء الإداري ومجلس الدولة',
    'المحكمة الدستورية العليا',
    'المنازعات العقارية وقسمة المال الشائع',
    'التسجيل في الشهر العقاري',
    'صياغة ومراجعة العقود المدنية والتجارية',
    'تأسيس الشركات والتحكيم التجاري',
    'القضايا العمالية والتعويضات',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'الخدمات القانونية لمكتب جاد الرب للمحاماة',
    itemListElement: [
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'الطعون أمام محكمة النقض والإدارية العليا والدستورية', url: `${SITE_URL}/specialties/appeals` } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'المنازعات العقارية وقسمة المال الشائع والشهر العقاري', url: `${SITE_URL}/specialties/real-estate` } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'صياغة العقود والمنازعات المدنية والتعويضات', url: `${SITE_URL}/specialties/contracts-civil` } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'تأسيس الشركات والقانون التجاري والتحكيم', url: `${SITE_URL}/specialties/business-commercial` } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'منازعات القضاء الإداري ومجلس الدولة', url: `${SITE_URL}/specialties/administrative` } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'القضايا العمالية وعلاقات العمل', url: `${SITE_URL}/specialties/labor` } },
    ],
  },
  availableLanguage: ['ar', 'en'],
  sameAs: [
    'https://www.facebook.com/malegal',
  ],
};

export const FOUNDER_SCHEMA = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#founder`,
  name: FOUNDER_NAME,
  jobTitle: 'المحامي بالنقض والدستورية والإدارية العليا',
  worksFor: { '@id': `${SITE_URL}/#organization` },
  url: `${SITE_URL}/about`,
  // الحسابات الشخصية تتبع الشخص لا المكتب.
  sameAs: [
    'https://x.com/mahmoud_a_hamyd',
    'https://www.linkedin.com/in/mahmoud-abdel-hamid-0a4664374',
  ],
  image: {
    '@type': 'ImageObject',
    url: `${SITE_URL}/mahmoud-abdel-hamid-lawyer-portrait.webp`,
    caption: 'الأستاذ محمود عبد الحميد جاد الرب – المحامي بالنقض والدستورية والإدارية العليا',
  },
};

export const WEBSITE_SCHEMA = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: `${SITE_URL}/`,
  description: 'مكتب محاماة مصري يقدم استشارات وتمثيلاً قضائياً وحلولاً قانونية للأفراد والشركات والمستثمرين.',
};

export function organizationJsonLd() {
  return JSON.stringify(ORGANIZATION_SCHEMA);
}
