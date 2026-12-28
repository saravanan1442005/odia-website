import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Hospitals & Odia Doctors Directory in Tamil Nadu',
  description: 'Comprehensive directory of hospitals with Odia-speaking doctors, medical staff, 24/7 emergency departments, ICU, and blood bank facilities across Chennai, Vellore, Coimbatore, and Tamil Nadu.',
  keywords: [
    'Hospitals in Chennai for Odia patients',
    'Odia speaking doctors Chennai',
    'CMC Vellore Odia patient guide',
    'Apollo Greams Road Odia assistance',
    'MIOT Hospital Odia help',
    'Emergency hospitals Tamil Nadu',
  ],
  alternates: {
    canonical: '/emergency/hospitals',
  },
  openGraph: {
    title: 'Hospitals & Odia Doctors Directory in Tamil Nadu | PrabasiOdia',
    description: 'Find trusted hospitals with Odia-speaking doctors and 24/7 emergency contacts in Tamil Nadu.',
    url: 'https://prabasiodia.in/emergency/hospitals',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hospitals & Odia Doctors Directory in Tamil Nadu | PrabasiOdia',
    description: 'Find trusted hospitals with Odia-speaking doctors and 24/7 emergency contacts in Tamil Nadu.',
  },
};

export default function HospitalsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://prabasiodia.in' },
          { name: 'Emergency & Health', url: 'https://prabasiodia.in/emergency/hospitals' },
          { name: 'Hospitals Directory', url: 'https://prabasiodia.in/emergency/hospitals' },
        ]}
      />
      {children}
    </>
  );
}
