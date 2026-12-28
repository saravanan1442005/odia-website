import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Odia Community Groups & Associations in Tamil Nadu',
  description: 'Join verified Odia WhatsApp groups, cultural associations, Telegram channels, and Facebook communities in Chennai, Coimbatore, Vellore, and across Tamil Nadu to stay connected.',
  keywords: [
    'Odia community Tamil Nadu',
    'Odia WhatsApp group Chennai',
    'Odias in Chennai association',
    'Odia club Chennai',
    'South India Odia association',
    'Odia cultural samiti Chennai',
  ],
  alternates: {
    canonical: '/community/groups',
  },
  openGraph: {
    title: 'Odia Community Groups & Associations in Tamil Nadu | PrabasiOdia',
    description: 'Connect with local Odia associations, cultural samitis, and community groups across Tamil Nadu.',
    url: 'https://prabasiodia.in/community/groups',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Odia Community Groups & Associations in Tamil Nadu | PrabasiOdia',
    description: 'Connect with local Odia associations, cultural samitis, and community groups across Tamil Nadu.',
  },
};

export default function GroupsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://prabasiodia.in' },
          { name: 'Community', url: 'https://prabasiodia.in/community/groups' },
          { name: 'Community Groups', url: 'https://prabasiodia.in/community/groups' },
        ]}
      />
      {children}
    </>
  );
}
