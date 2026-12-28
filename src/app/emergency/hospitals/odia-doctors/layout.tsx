import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://prabasiodia.in';

export const metadata: Metadata = {
  title: 'Odia Speaking Doctors in Chennai & CMC Vellore, Tamil Nadu | PrabasiOdia',
  description: 'Find verified Odia-speaking doctors, specialists, surgeons, and physicians in Chennai, CMC Vellore, Coimbatore, and across Tamil Nadu hospitals with direct consultation hours and hospital affiliations.',
  keywords: [
    'Odia doctors in Chennai',
    'Odia doctors in Chennai',
    'Odia speaking doctors Tamil Nadu',
    'Odia doctors near Apollo Chennai',
    'Odia doctors Vellore CMC',
    'CMC Vellore Odia patient help',
    'Odia cardiologist Chennai',
    'Odia oncologist Chennai',
    'Odia orthopedic doctor Chennai',
    'Odia doctors directory Tamil Nadu',
    'ଓଡ଼ିଆ ଡାକ୍ତର ଚେନ୍ନାଇ',
    'ସିଏମସି ଭେଲୋର ଓଡ଼ିଆ ଡାକ୍ତର',
    'Prabasi Odia doctors',
  ],
  alternates: {
    canonical: '/emergency/hospitals/odia-doctors',
  },
  openGraph: {
    title: 'Odia Speaking Doctors in Chennai & Tamil Nadu | PrabasiOdia',
    description: 'Find verified Odia-speaking doctors, specialists, and physicians across top hospitals in Tamil Nadu.',
    url: `${SITE_URL}/emergency/hospitals/odia-doctors`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Odia Speaking Doctors in Chennai & Tamil Nadu | PrabasiOdia',
    description: 'Find verified Odia-speaking doctors, specialists, and physicians across top hospitals in Tamil Nadu.',
  },
};

export default function OdiaDoctorsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: SITE_URL },
          { name: 'Hospitals & Healthcare', url: `${SITE_URL}/emergency/hospitals` },
          { name: 'Odia Doctors', url: `${SITE_URL}/emergency/hospitals/odia-doctors` },
        ]}
      />
      {children}
    </>
  );
}
