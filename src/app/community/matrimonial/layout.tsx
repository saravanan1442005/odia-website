import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Odia Matrimony in Tamil Nadu – Verified Brides & Grooms',
  description: 'Find your life partner within the Odia community living in Chennai, Coimbatore, Vellore and across Tamil Nadu. Admin-verified matrimonial profiles, privacy controls, and direct interest expressions.',
  keywords: [
    'Odia matrimony Tamil Nadu',
    'Odia bride groom Chennai',
    'Odia marriage Tamil Nadu',
    'Prabasi Odia matrimonial',
    'Odia matrimony Vellore',
    'Odia matrimony Coimbatore',
    'Odia wedding Tamil Nadu',
    'ଓଡ଼ିଆ ବିବାହ ତାମିଲନାଡ଼ୁ',
  ],
  alternates: {
    canonical: '/community/matrimonial',
  },
  openGraph: {
    title: 'Odia Matrimony in Tamil Nadu | PrabasiOdia',
    description: 'Find verified Odia brides & grooms in Tamil Nadu with privacy controls and admin verification.',
    url: 'https://prabasiodia.in/community/matrimonial',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Odia Matrimony in Tamil Nadu | PrabasiOdia',
    description: 'Find verified Odia brides & grooms in Tamil Nadu with privacy controls and admin verification.',
  },
};

export default function MatrimonialLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://prabasiodia.in' },
          { name: 'Community', url: 'https://prabasiodia.in/community/groups' },
          { name: 'Odia Matrimony', url: 'https://prabasiodia.in/community/matrimonial' },
        ]}
      />
      {children}
    </>
  );
}
