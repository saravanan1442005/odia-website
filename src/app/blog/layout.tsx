import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Odia Community Blog & Stories',
  description: 'Read inspiring stories, cultural articles, travel guides, Odia recipes, and community updates from Odias living across Tamil Nadu.',
  keywords: [
    'Odia blog Tamil Nadu',
    'Prabasi Odia stories',
    'Odia culture Chennai',
    'Odia festivals Tamil Nadu',
    'Odia food experiences Chennai',
    'Rath Yatra celebration Tamil Nadu',
  ],
  alternates: {
    canonical: '/blog',
  },
  openGraph: {
    title: 'Odia Community Blog & Stories | PrabasiOdia',
    description: 'Inspiring stories, cultural insights, and community updates from Odias in Tamil Nadu.',
    url: 'https://prabasiodia.in/blog',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Odia Community Blog & Stories | PrabasiOdia',
    description: 'Inspiring stories, cultural insights, and community updates from Odias in Tamil Nadu.',
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://prabasiodia.in' },
          { name: 'Blog', url: 'https://prabasiodia.in/blog' },
        ]}
      />
      {children}
    </>
  );
}
