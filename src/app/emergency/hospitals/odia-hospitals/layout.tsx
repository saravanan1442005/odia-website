import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Hospitals with Odia Assistance in Tamil Nadu',
  description: 'Explore top multi-speciality and super-speciality hospitals across Chennai, Vellore, and Coimbatore with dedicated Odia patient support, translation, and guest houses nearby.',
  keywords: [
    'Hospitals with Odia help Chennai',
    'Best hospital for Odia patients Chennai',
    'Hospitals near Greams Road Chennai',
    'Apollo Chennai Odia helpdesk',
    'CMC Vellore Odia helpdesk',
  ],
  alternates: {
    canonical: '/emergency/hospitals/odia-hospitals',
  },
  openGraph: {
    title: 'Hospitals with Odia Assistance in Tamil Nadu | PrabasiOdia',
    description: 'Top hospitals in Tamil Nadu with dedicated Odia support, helpdesks, and patient coordination.',
    url: 'https://prabasiodia.in/emergency/hospitals/odia-hospitals',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hospitals with Odia Assistance in Tamil Nadu | PrabasiOdia',
    description: 'Top hospitals in Tamil Nadu with dedicated Odia support, helpdesks, and patient coordination.',
  },
};

export default function OdiaHospitalsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://prabasiodia.in' },
          { name: 'Hospitals & Healthcare', url: 'https://prabasiodia.in/emergency/hospitals' },
          { name: 'Odia Hospitals', url: 'https://prabasiodia.in/emergency/hospitals/odia-hospitals' },
        ]}
      />
      {children}
    </>
  );
}
