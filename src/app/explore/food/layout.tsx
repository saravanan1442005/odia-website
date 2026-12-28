import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://prabasiodia.in';

export const metadata: Metadata = {
  title: 'Odia Food, Mess & Restaurants in Chennai & Tamil Nadu | PrabasiOdia',
  description: 'Discover authentic Odia food, mess, sweet shops, cloud kitchens, and home delivery across Chennai, Coimbatore, Vellore and Tamil Nadu. Dalma, pakhala bhata, machha besara, rasagola, and chenna poda.',
  keywords: [
    'Odia food Chennai',
    'Oriya food Chennai',
    'Odia mess Chennai',
    'Oriya mess Chennai',
    'Odia restaurant Tamil Nadu',
    'Odia sweets Chennai',
    'Dalma pakhala in Chennai',
    'Odia cloud kitchen Chennai',
    'Odisha rasagola Chennai',
    'Chenna Poda Chennai',
    'ଓଡ଼ିଆ ଖାଦ୍ୟ ଚେନ୍ନାଇ',
    'ଓଡ଼ିଆ ମେସ୍',
    'ଓଡ଼ିଆ ଖାଦ୍ୟ',
    'ଛେନା ପୋଡ଼',
    'Prabasi Odia food',
  ],
  alternates: {
    canonical: '/explore/food',
  },
  openGraph: {
    title: 'Odia Food, Mess & Restaurants in Tamil Nadu | PrabasiOdia',
    description: 'Find authentic Odia restaurants, sweet shops, cloud kitchens, and Bhubaneswar flavors in Tamil Nadu.',
    url: `${SITE_URL}/explore/food`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Odia Food, Mess & Restaurants in Tamil Nadu | PrabasiOdia',
    description: 'Find authentic Odia restaurants, sweet shops, cloud kitchens, and Bhubaneswar flavors in Tamil Nadu.',
  },
};

export default function FoodLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: SITE_URL },
          { name: 'Odia Food & Restaurants', url: `${SITE_URL}/explore/food` },
        ]}
      />
      {children}
    </>
  );
}
