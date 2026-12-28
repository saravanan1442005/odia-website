import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Odia Lawyers & Legal Services in Tamil Nadu',
  description: 'Connect with verified Odia-speaking advocates, lawyers and legal consultants in Chennai and across Tamil Nadu for property verification, documentation, civil, and corporate legal assistance.',
  keywords: [
    'Odia lawyers Chennai',
    'Odia advocate Tamil Nadu',
    'Odia legal consultation Chennai',
    'Odia property lawyer Chennai',
    'Legal documentation assistance Tamil Nadu',
  ],
  alternates: {
    canonical: '/services/legal',
  },
  openGraph: {
    title: 'Odia Lawyers & Legal Services in Tamil Nadu | PrabasiOdia',
    description: 'Find trusted Odia-speaking advocates and legal assistance across Tamil Nadu.',
    url: 'https://prabasiodia.in/services/legal',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Odia Lawyers & Legal Services in Tamil Nadu | PrabasiOdia',
    description: 'Find trusted Odia-speaking advocates and legal assistance across Tamil Nadu.',
  },
};

export default function LegalServicesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://prabasiodia.in' },
          { name: 'Services', url: 'https://prabasiodia.in/services/government' },
          { name: 'Legal Services', url: 'https://prabasiodia.in/services/legal' },
        ]}
      />
      {children}
    </>
  );
}
