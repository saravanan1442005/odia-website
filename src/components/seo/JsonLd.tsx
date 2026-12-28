import React from 'react';

interface OrganizationJsonLdProps {
  name?: string;
  url?: string;
  logo?: string;
  description?: string;
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://prabasiodia.in';

export function OrganizationJsonLd({
  name = 'PrabasiOdia',
  url = SITE_URL,
  logo = `${SITE_URL}/logo.png`,
  description = 'Official Odia community platform in Tamil Nadu connecting Odias with PG accommodation, authentic food and mess, Odia speaking doctors, emergency healthcare, ambulance, and community events.',
}: OrganizationJsonLdProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    alternateName: [
      'Prabasi Odia',
      'Probashi Odia',
      'Prabasi Oriya',
      'prabasiodia',
      'ପ୍ରବାସୀ ଓଡ଼ିଆ',
      'ଓଡ଼ିଆ',
      'ଓଡ଼ିଶା',
      'Odia Community Tamil Nadu',
      'Oriya Community Tamil Nadu',
      'Odias in Chennai',
      'ஒடியா சமூகம் தமிழ்நாடு',
      'ஒடியா',
    ],
    url,
    logo,
    description,
    disambiguatingDescription: 'Prabasi Odia (ପ୍ରବାସୀ ଓଡ଼ିଆ) is the premier community portal serving Odia-speaking residents, students, professionals, and medical patients across Tamil Nadu.',
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    areaServed: [
      { '@type': 'City', name: 'Chennai' },
      { '@type': 'City', name: 'Coimbatore' },
      { '@type': 'City', name: 'Madurai' },
      { '@type': 'City', name: 'Tiruchirappalli' },
      { '@type': 'City', name: 'Vellore' },
      { '@type': 'City', name: 'Salem' },
    ],
    knowsLanguage: ['en', 'or', 'ta'],
    knowsAbout: [
      'Odia Community in Tamil Nadu',
      'Odia Food and Mess in Chennai',
      'Odia Speaking Doctors in Chennai and CMC Vellore',
      'Interstate Ambulance Chennai to Bhubaneswar',
      'Odia PG Accommodation in Tamil Nadu',
      'Rath Yatra in Chennai and Tamil Nadu',
      'Odia Matrimonial in Tamil Nadu',
    ],
    sameAs: [
      'https://facebook.com/prabasiodia',
      'https://instagram.com/prabasiodia',
      'https://twitter.com/prabasiodia',
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface WebSiteJsonLdProps {
  name?: string;
  url?: string;
}

export function WebSiteJsonLd({
  name = 'PrabasiOdia',
  url = SITE_URL,
}: WebSiteJsonLdProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    alternateName: [
      'Prabasi Odia',
      'Probashi Odia',
      'Prabasi Oriya',
      'prabasiodia',
      'ପ୍ରବାସୀ ଓଡ଼ିଆ',
      'ଓଡ଼ିଆ',
      'Odia Community Portal',
    ],
    url,
    inLanguage: ['en-IN', 'or-IN', 'ta-IN'],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${url}/explore/stay?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface FAQItem {
  question: string;
  answer: string;
}

export function FAQJsonLd({ items }: { items: FAQItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function HomeFaqJsonLd() {
  const defaultFaqs: FAQItem[] = [
    {
      question: 'What is Prabasi Odia (ପ୍ରବାସୀ ଓଡ଼ିଆ)?',
      answer: 'Prabasi Odia (also searched as Prabasi Oriya, Probashi Odia, or ପ୍ରବାସୀ ଓଡ଼ିଆ) is the premier community platform for Odia-speaking people living in Tamil Nadu. It provides verified directories for Odia PG accommodation, authentic Odia food and mess, Odia speaking doctors in Chennai & CMC Vellore, interstate ICU road ambulance from Tamil Nadu to Odisha, matrimonial matches, and cultural festivals like Rath Yatra and Raja Parba.',
    },
    {
      question: 'Where can I find authentic Odia food, mess, and sweets in Chennai & Tamil Nadu?',
      answer: 'Prabasi Odia features a curated directory of authentic Odia restaurants, daily mess services, sweets (chenna poda, rasagola, rasabali), dalma & pakhala spots, and cloud kitchens across Chennai (T. Nagar, Velachery, Central, Anna Nagar), Coimbatore, and Vellore.',
    },
    {
      question: 'How to find Odia speaking doctors in Chennai and CMC Vellore?',
      answer: 'Prabasi Odia lists verified Odia speaking doctors, healthcare specialists, and patient care assistants in top hospitals across Chennai and CMC Vellore to help patients and families communicate comfortably.',
    },
    {
      question: 'How can I book an interstate ambulance from Chennai / Tamil Nadu to Bhubaneswar / Odisha?',
      answer: 'Through Prabasi Odia emergency services, you can directly contact verified 24/7 private ICU road ambulances equipped with ventilators, monitors, and oxygen support for patient transport from Chennai, Vellore, and Tamil Nadu to Bhubaneswar, Cuttack, and Odisha.',
    },
    {
      question: 'How do I connect with the Odia community in Tamil Nadu?',
      answer: 'You can explore verified WhatsApp and Telegram community groups, participate in cultural and Rath Yatra events, and register for Odia matrimonial connections across Tamil Nadu on prabasiodia.in.',
    },
  ];

  return <FAQJsonLd items={defaultFaqs} />;
}
