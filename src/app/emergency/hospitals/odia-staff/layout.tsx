import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Odia Hospital Staff & Patient Coordinators in Tamil Nadu',
  description: 'Connect with verified Odia-speaking nurses, administrative staff, interpreters, and patient care coordinators in Chennai and Tamil Nadu hospitals for hassle-free medical assistance.',
  keywords: [
    'Odia hospital staff Chennai',
    'Odia patient coordinator Chennai',
    'Odia medical interpreter Tamil Nadu',
    'Odia nursing staff Chennai',
    'Hospital help for Odia patients Chennai',
  ],
  alternates: {
    canonical: '/emergency/hospitals/odia-staff',
  },
  openGraph: {
    title: 'Odia Hospital Staff & Patient Coordinators | PrabasiOdia',
    description: 'Find Odia-speaking healthcare staff, coordinators, and medical interpreters across Tamil Nadu.',
    url: 'https://prabasiodia.in/emergency/hospitals/odia-staff',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Odia Hospital Staff & Patient Coordinators | PrabasiOdia',
    description: 'Find Odia-speaking healthcare staff, coordinators, and medical interpreters across Tamil Nadu.',
  },
};

export default function OdiaStaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://prabasiodia.in' },
          { name: 'Hospitals & Healthcare', url: 'https://prabasiodia.in/emergency/hospitals' },
          { name: 'Odia Staff', url: 'https://prabasiodia.in/emergency/hospitals/odia-staff' },
        ]}
      />
      {children}
    </>
  );
}
