import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://prabasiodia.in';

export const metadata: Metadata = {
  title: 'Emergency SOS & Ambulance in Tamil Nadu – Chennai to Bhubaneswar ICU Ambulance',
  description: '24/7 Emergency helpline (108, 112) and verified private ambulance providers in Chennai, Vellore, and Tamil Nadu. Specialised in interstate ICU patient transport from Tamil Nadu to Odisha (Chennai to Bhubaneswar road ambulance).',
  keywords: [
    'Ambulance Chennai to Bhubaneswar',
    'Chennai to Bhubaneswar road ambulance ICU',
    'Ambulance Tamil Nadu to Odisha',
    'Vellore to Bhubaneswar patient ambulance',
    'ICU ambulance Chennai',
    'Emergency SOS Tamil Nadu',
    'ଚେନ୍ନାଇରୁ ଭୁବନେଶ୍ୱର ଆମ୍ବୁଲାନ୍ସ',
    'ଆଇସିୟୁ ଆମ୍ବୁଲାନ୍ସ ତାମିଲନାଡ଼ୁ',
    'Odia patient ambulance Chennai',
    'Odia ambulance Chennai to Bhubaneswar',
    'Prabasi Odia ambulance',
  ],
  alternates: {
    canonical: '/emergency/ambulance',
  },
  openGraph: {
    title: 'Emergency SOS & Ambulance Services in Tamil Nadu | PrabasiOdia',
    description: 'Instant emergency SOS calling and inter-state ICU patient transport from Tamil Nadu to Odisha.',
    url: `${SITE_URL}/emergency/ambulance`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Emergency SOS & Ambulance Services in Tamil Nadu | PrabasiOdia',
    description: 'Instant emergency SOS calling and inter-state ICU patient transport from Tamil Nadu to Odisha.',
  },
};

export default function AmbulanceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: SITE_URL },
          { name: 'Emergency Services', url: `${SITE_URL}/emergency/hospitals` },
          { name: 'Ambulance & SOS', url: `${SITE_URL}/emergency/ambulance` },
        ]}
      />
      {children}
    </>
  );
}
