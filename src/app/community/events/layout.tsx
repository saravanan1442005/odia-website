import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Odia Events, Rath Yatra & Festivals in Tamil Nadu',
  description: 'Explore upcoming Rath Yatra pandals, Bali Yatra, Raja Parba, Pana Sankranti (Nabobarsho), and Odia musical cultural nights across Chennai, Coimbatore, Vellore and Tamil Nadu.',
  keywords: [
    'Rath Yatra Chennai',
    'Rath Yatra pandals Chennai',
    'Odia events Tamil Nadu',
    'Raja Parba Chennai',
    'Pana Sankranti Chennai celebration',
    'Odia cultural events Tamil Nadu',
    'Bali Yatra Chennai',
  ],
  alternates: {
    canonical: '/community/events',
  },
  openGraph: {
    title: 'Odia Events, Rath Yatra & Festivals in Tamil Nadu | PrabasiOdia',
    description: 'Find upcoming Rath Yatra pandals, Odia festivals, and community celebrations in Tamil Nadu.',
    url: 'https://prabasiodia.in/community/events',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Odia Events, Rath Yatra & Festivals in Tamil Nadu | PrabasiOdia',
    description: 'Find upcoming Rath Yatra pandals, Odia festivals, and community celebrations in Tamil Nadu.',
  },
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://prabasiodia.in' },
          { name: 'Community', url: 'https://prabasiodia.in/community/groups' },
          { name: 'Odia Events & Festivals', url: 'https://prabasiodia.in/community/events' },
        ]}
      />
      {children}
    </>
  );
}
