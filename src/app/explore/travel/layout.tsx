import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Travel, Metro, MTC Bus & Train Guide in Tamil Nadu',
  description: 'Plan your travel across Chennai and Tamil Nadu with MTC bus routes, Chennai Metro timing & maps, suburban trains, autos, and rides. Includes Tamil audio phrases for easy communication.',
  keywords: [
    'Chennai travel guide Odia',
    'Tamil Nadu transport guide',
    'MTC bus routes Chennai',
    'Chennai metro route map',
    'Chennai suburban train timing',
    'Tamil phrases for Odia travelers',
    'How to travel in Chennai for Odias',
  ],
  alternates: {
    canonical: '/explore/travel',
  },
  openGraph: {
    title: 'Travel, Metro, MTC Bus & Train Guide in Tamil Nadu | PrabasiOdia',
    description: 'Complete transit guide for Odias in Tamil Nadu: metro maps, bus routes, trains, and auto fare help.',
    url: 'https://prabasiodia.in/explore/travel',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Travel, Metro, MTC Bus & Train Guide in Tamil Nadu | PrabasiOdia',
    description: 'Complete transit guide for Odias in Tamil Nadu: metro maps, bus routes, trains, and auto fare help.',
  },
};

export default function TravelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://prabasiodia.in' },
          { name: 'Travel & Transport Guide', url: 'https://prabasiodia.in/explore/travel' },
        ]}
      />
      {children}
    </>
  );
}
