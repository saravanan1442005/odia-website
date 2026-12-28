import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import './globals.css';
import Script from 'next/script';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ChatWidget } from '@/components/chatbot/ChatWidget';
import { LiveViewCounter } from '@/components/layout/LiveViewCounter';
import { AuthProvider } from '@/lib/auth/AuthContext';
import { GlobalLoader } from '@/components/layout/GlobalLoader';
import { LanguageProvider } from '@/lib/contexts/LanguageContext';
import { BlockedCheck } from '@/components/layout/BlockedCheck';
import { AlertProvider } from '@/lib/contexts/AlertContext';
import { cookies } from 'next/headers';
import { WelcomeModal } from '@/components/layout/WelcomeModal';
import { FeatureTour } from '@/components/layout/FeatureTour';
import { PageSkeletonLoader } from '@/components/ui/PageSkeletonLoader';
import { LanguageTransitionOverlay } from '@/components/layout/LanguageTransitionOverlay';

import { WebSiteJsonLd, OrganizationJsonLd, HomeFaqJsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://prabasiodia.in';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'PrabasiOdia (ପ୍ରବାସୀ ଓଡ଼ିଆ) – #1 Odia Community in Tamil Nadu | Food, Stay, Doctors, Ambulance',
    template: '%s | PrabasiOdia – Odia Community',
  },
  description: 'Prabasi Odia (ପ୍ରବାସୀ ଓଡ଼ିଆ / Prabasi Odia) – The official #1 community portal for Odias living in Tamil Nadu. Verified Odia PG accommodation, authentic Odia food & mess, Odia speaking doctors in Chennai & CMC Vellore, 24/7 interstate ICU ambulance Chennai to Bhubaneswar, Rath Yatra events, and matrimonial matching across Chennai, Coimbatore, Vellore & Tamil Nadu.',
  keywords: [
    'odia',
    'oriya',
    'prabasi odia',
    'probashi odia',
    'prabasiodia',
    'prabasi oriya',
    'prabasi odia tamil nadu',
    'odia community tamil nadu',
    'ପ୍ରବାସୀ ଓଡ଼ିଆ',
    'ଓଡ଼ିଆ',
    'ଓଡ଼ିଶା',
    'ଓଡ଼ିଆ ମେସ୍ ଚେନ୍ନାଇ',
    'ଓଡ଼ିଆ ଖାଦ୍ୟ ତାମିଲନାଡ଼ୁ',
    'ଓଡ଼ିଆ ଡାକ୍ତର',
    'ରଥଯାତ୍ରା ଚେନ୍ନାଇ',
    'odia community in tamil nadu',
    'odias in chennai',
    'odia in tamil nadu',
    'odia pg chennai',
    'odia food chennai',
    'odia mess chennai',
    'odia hotel chennai',
    'odia restaurant chennai',
    'odia sweets chennai',
    'odisha rasagola chennai',
    'odia doctors chennai',
    'odia speaking doctors vellore',
    'cmc vellore odia patient help',
    'ambulance chennai to bhubaneswar',
    'icu ambulance tamil nadu to odisha',
    'rath yatra chennai',
    'odia association chennai',
    'odia matrimonial tamil nadu',
    'odia students tamil nadu',
    'odia workers tamil nadu',
    'ஒடியா',
    'ஒடியா சமூகம்',
    'சென்னையில் ஒடியா உணவு',
    'சென்னையில் ஒடியா மருத்துவர்',
  ],
  authors: [{ name: 'PrabasiOdia Community' }],
  creator: 'PrabasiOdia',
  publisher: 'PrabasiOdia',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'PrabasiOdia (ପ୍ରବାସୀ ଓଡ଼ିଆ) – #1 Odia Community in Tamil Nadu',
    description: 'Connecting Odias across Tamil Nadu. Verified Odia PG & food, Odia speaking doctors, interstate ICU ambulance Chennai to Bhubaneswar, matrimonial, and community events.',
    url: siteUrl,
    siteName: 'PrabasiOdia (ପ୍ରବାସୀ ଓଡ଼ିଆ)',
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'PrabasiOdia (ପ୍ରବାସୀ ଓଡ଼ିଆ) – Odia Community in Tamil Nadu',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PrabasiOdia (ପ୍ରବାସୀ ଓଡ଼ିଆ) – #1 Odia Community in Tamil Nadu',
    description: 'Connecting Odias across Tamil Nadu with verified PG, authentic food, Odia speaking doctors, ambulance, and community support.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
  other: {
    'geo.region': 'IN-TN',
    'geo.placename': 'Chennai, Tamil Nadu, India',
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=3' },
      { url: '/logo.png?v=3', type: 'image/png' },
    ],
    apple: [
      { url: '/logo.png?v=3' },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: '#800020',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const dismissed = cookieStore.get('pb_welcome_dismissed')?.value === 'true';

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script id="welcome-dismissed-check" strategy="beforeInteractive">
          {`
            try {
              if (document.cookie.indexOf('pb_welcome_dismissed=true') > -1 || localStorage.getItem('pb_welcome_dismissed') === 'true') {
                document.documentElement.classList.add('pb-welcome-dismissed');
              }
            } catch (e) {}
          `}
        </Script>
        <link rel="icon" href="/favicon.ico?v=3" sizes="any" />
        <link rel="icon" href="/logo.png?v=3" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png?v=3" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://translate.google.com" />
        <link rel="preconnect" href="https://translate.googleapis.com" />
        <link rel="dns-prefetch" href="https://translate.google.com" />
        <link rel="dns-prefetch" href="https://translate.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Noto+Sans+Oriya:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen flex flex-col" suppressHydrationWarning>
        <div id="google_translate_element" />
        <Script id="google-translate-init" strategy="afterInteractive">
          {`
            window.googleTranslateElementInit = function() {
              var runInit = function() {
                try {
                  if (window.google && window.google.translate) {
                    new window.google.translate.TranslateElement({
                      pageLanguage: 'en',
                      includedLanguages: 'or,ta,en',
                      layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
                      autoDisplay: false
                    }, 'google_translate_element');
                  }
                } catch (e) {
                  console.warn('Google Translate Init Warning:', e);
                }
              };
              // Defer briefly so React completes hydration before Google Translate mutates DOM text nodes
              setTimeout(runInit, 400);
            };
          `}
        </Script>
        <Script
          src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="lazyOnload"
        />
        <WebSiteJsonLd />
        <OrganizationJsonLd />
        <HomeFaqJsonLd />
        <LanguageProvider>
          <LanguageTransitionOverlay />
          <AlertProvider>
            <AuthProvider>
              <BlockedCheck>
                <WelcomeModal initiallyOpen={!dismissed} />
                <FeatureTour />
                <Navbar />
                <Suspense fallback={<PageSkeletonLoader />}>
                  <main className="flex-1">{children}</main>
                </Suspense>
                <Footer />
                <LiveViewCounter />
                <ChatWidget />
              </BlockedCheck>
            </AuthProvider>
          </AlertProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
