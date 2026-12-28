import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://prabasiodia.in';

export const metadata: Metadata = {
  title: 'Odia PG, Mess & Accommodation in Tamil Nadu – Chennai, Vellore',
  description: 'Find verified Odia-friendly PGs, mess, guest houses, and lodges across Chennai, Coimbatore, Vellore, and Tamil Nadu. Includes authentic Odia home food, AC, WiFi, and proximity to hospitals & colleges.',
  keywords: [
    'Odia PG Chennai',
    'Odia PG Chennai',
    'Odia accommodation Tamil Nadu',
    'Odia guest house near Apollo Chennai',
    'Odia lodge near CMC Vellore',
    'Odia PG OMR Chennai',
    'Odia PG Guindy Chennai',
    'PG for Odia students Chennai',
    'Odia food PG Chennai',
    'ଓଡ଼ିଆ ମେସ୍ ଚେନ୍ନାଇ',
    'ଓଡ଼ିଆ ପିଜି',
    'Prabasi Odia stay',
    'Probashi Odia Chennai hostel',
  ],
  alternates: {
    canonical: '/explore/stay',
  },
  openGraph: {
    title: 'Odia PG, Mess & Accommodation in Tamil Nadu | PrabasiOdia',
    description: 'Find verified Odia-friendly PGs, guest houses, and hotels across Chennai, Vellore, and Tamil Nadu.',
    url: `${SITE_URL}/explore/stay`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Odia PG, Mess & Accommodation in Tamil Nadu | PrabasiOdia',
    description: 'Find verified Odia-friendly PGs, guest houses, and hotels across Chennai, Vellore, and Tamil Nadu.',
  },
};

export default function StayLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: SITE_URL },
          { name: 'Explore Accommodation', url: `${SITE_URL}/explore/stay` },
        ]}
      />
      {children}
    </>
  );
}
