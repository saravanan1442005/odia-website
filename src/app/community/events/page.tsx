'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  Calendar as CalendarIcon, 
  MapPin, 
  User, 
  Phone, 
  ExternalLink, 
  ArrowRight, 
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Info,
  Users,
  Globe,
  MessageSquare,
  Send,
  Filter,
  ListOrdered,
  ArrowUpRight,
  Sparkles,
  Sprout,
  Flame,
  Coins,
  Feather,
  PartyPopper,
  Palette,
  Heart,
  Clock,
  Plus,
  Edit,
  Search,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CITIES } from '@/lib/constants';
import { useFirestore } from '@/lib/hooks/useFirestore';
import { CommunityEvent, CommunityGroup } from '@/types';
import { useAuth } from '@/lib/auth/AuthContext';
import { canAccess } from '@/lib/permissions';
import { AdminEventDialog } from '@/components/admin/AdminEventDialog';

const categoryColors: Record<string, string> = { 
  festival: 'bg-amber-100 text-amber-700', 
  cultural: 'bg-purple-100 text-purple-700', 
  social: 'bg-blue-100 text-blue-700', 
  religious: 'bg-emerald-100 text-emerald-700' 
};

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  festival: PartyPopper,
  cultural: Palette,
  social: Users,
  religious: Heart,
};

const festivalIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'rath-yatra': Sparkles,
  'pana-sankranti': Sprout,
  'raja-parba': PartyPopper,
  'nuakhai': Coins,
  'utkala-dibasa': Feather,
  'bali-yatra': Flame,
  'kumar-purnima': BookOpen,
};

/* ── Inline SVG Social Icons for Compatibility ── */
const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const LinkedinIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

/* ══════════════════════════════════════════════════════════
   Odia Calendar (Odia Panjika) Conversion Logic
   Solar months starting Baisakha 1 = Pana Sankranti (April 14)
   Months: Baisakha(1)..Chaitra(12)
   ══════════════════════════════════════════════════════════ */

const ODIA_MONTHS = [
  'ବୈଶାଖ', 'ଜ୍ୟେଷ୍ଠ', 'ଆଷାଢ଼', 'ଶ୍ରାବଣ', 'ଭାଦ୍ରବ', 'ଆଶ୍ୱିନ',
  'କାର୍ତ୍ତିକ', 'ମାର୍ଗଶିର', 'ପୌଷ', 'ମାଘ', 'ଫାଲ୍ଗୁନ', 'ଚୈତ୍ର',
];

const ODIA_MONTHS_EN = [
  'Baisakha', 'Jyestha', 'Ashadha', 'Shrabana', 'Bhadraba', 'Ashwina',
  'Kartika', 'Margashira', 'Pausha', 'Magha', 'Phalguna', 'Chaitra',
];

const ODIA_DAYS = ['ରବିବାର', 'ସୋମବାର', 'ମଙ୍ଗଳବାର', 'ବୁଧବାର', 'ଗୁରୁବାର', 'ଶୁକ୍ରବାର', 'ଶନିବାର'];
const ODIA_DAYS_EN = ['Rabibara', 'Somabara', 'Mangalabara', 'Budhabara', 'Gurubara', 'Shukrabara', 'Shanibara'];
const ODIA_DAYS_SHORT = ['ରବି', 'ସୋମ', 'ମଙ୍ଗଳ', 'ବୁଧ', 'ଗୁରୁ', 'ଶୁକ୍ର', 'ଶନି'];

const ODIA_DIGITS = ['୦', '୧', '୨', '୩', '୪', '୫', '୬', '୭', '୮', '୯'];

const ENGLISH_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function toOdiaDigits(num: number): string {
  return String(num).split('').map(d => ODIA_DIGITS[parseInt(d)] || d).join('');
}

function odiaMonthDays(month: number, isLeap: boolean): number {
  if (month <= 5) return 31;
  if (month === 12 && isLeap) return 31;
  return 30;
}

function isGregorianLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
}

function convertToOdiaDate(date: Date): { day: number; month: number; year: number; dayOfWeek: number } {
  const gYear = date.getFullYear();
  const gMonth = date.getMonth() + 1;
  const gDay = date.getDate();
  const dayOfWeek = date.getDay();

  const baisakhaStart = 14; // Pana Sankranti / Odia New Year: April 14

  const daysInMonth = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (isGregorianLeap(gYear)) daysInMonth[2] = 29;

  let gDayOfYear = 0;
  for (let i = 1; i < gMonth; i++) gDayOfYear += daysInMonth[i];
  gDayOfYear += gDay;

  let baisakhaDayOfYear = 0;
  for (let i = 1; i < 4; i++) baisakhaDayOfYear += daysInMonth[i];
  baisakhaDayOfYear += baisakhaStart;

  let odiaYear: number;
  let daysSinceBaisakha: number;

  if (gDayOfYear >= baisakhaDayOfYear) {
    odiaYear = gYear - 593;
    daysSinceBaisakha = gDayOfYear - baisakhaDayOfYear;
  } else {
    odiaYear = gYear - 594;
    const prevDaysInMonth = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (isGregorianLeap(gYear - 1)) prevDaysInMonth[2] = 29;
    let prevBaisakhaDayOfYear = 0;
    for (let i = 1; i < 4; i++) prevBaisakhaDayOfYear += prevDaysInMonth[i];
    prevBaisakhaDayOfYear += baisakhaStart;
    let totalDaysPrevYear = 0;
    for (let i = 1; i <= 12; i++) totalDaysPrevYear += prevDaysInMonth[i];
    daysSinceBaisakha = (totalDaysPrevYear - prevBaisakhaDayOfYear) + gDayOfYear;
  }

  const isLeap = isGregorianLeap(gYear);
  let odiaMonth = 1;
  let remaining = daysSinceBaisakha;
  for (let m = 1; m <= 12; m++) {
    const daysInOMonth = odiaMonthDays(m, isLeap);
    if (remaining < daysInOMonth) {
      odiaMonth = m;
      break;
    }
    remaining -= daysInOMonth;
    if (m === 12) odiaMonth = 12;
  }

  const odiaDay = remaining + 1;

  return { day: odiaDay, month: odiaMonth, year: odiaYear, dayOfWeek };
}

/* ── Important Odia Observances (Tithi-based for 2026) ── */
const ODIA_OBSERVANCES: Record<string, { nameOr: string; nameEn: string; type: 'purnima' | 'amavasya' | 'ekadashi' | 'special' }> = {
  '2026-01-13': { nameOr: 'ପୂର୍ଣ୍ଣିମା', nameEn: 'Purnima (Full Moon)', type: 'purnima' },
  '2026-01-28': { nameOr: 'ଅମାବାସ୍ୟା', nameEn: 'Amavasya (New Moon)', type: 'amavasya' },
  '2026-02-12': { nameOr: 'ପୂର୍ଣ୍ଣିମା', nameEn: 'Purnima', type: 'purnima' },
  '2026-02-27': { nameOr: 'ଅମାବାସ୍ୟା', nameEn: 'Amavasya', type: 'amavasya' },
  '2026-03-03': { nameOr: 'ଦୋଳ ପୂର୍ଣ୍ଣିମା', nameEn: 'Dola Purnima (Holi)', type: 'special' },
  '2026-03-29': { nameOr: 'ଅମାବାସ୍ୟା', nameEn: 'Amavasya', type: 'amavasya' },
  '2026-04-12': { nameOr: 'ପୂର୍ଣ୍ଣିମା', nameEn: 'Purnima', type: 'purnima' },
  '2026-04-27': { nameOr: 'ଅମାବାସ୍ୟା', nameEn: 'Amavasya', type: 'amavasya' },
  '2026-05-12': { nameOr: 'ବୁଦ୍ଧ ପୂର୍ଣ୍ଣିମା', nameEn: 'Buddha Purnima', type: 'purnima' },
  '2026-05-26': { nameOr: 'ଅମାବାସ୍ୟା', nameEn: 'Amavasya', type: 'amavasya' },
  '2026-06-29': { nameOr: 'ସ୍ନାନ ପୂର୍ଣ୍ଣିମା', nameEn: 'Snana Purnima', type: 'special' },
  '2026-06-25': { nameOr: 'ଅମାବାସ୍ୟା', nameEn: 'Amavasya', type: 'amavasya' },
  '2026-07-10': { nameOr: 'ଗୁରୁ ପୂର୍ଣ୍ଣିମା', nameEn: 'Guru Purnima', type: 'purnima' },
  '2026-07-25': { nameOr: 'ଅମାବାସ୍ୟା', nameEn: 'Amavasya', type: 'amavasya' },
  '2026-08-28': { nameOr: 'ଗହ୍ମା ପୂର୍ଣ୍ଣିମା', nameEn: 'Gamha Purnima (Rakhi)', type: 'special' },
  '2026-08-23': { nameOr: 'ଅମାବାସ୍ୟା', nameEn: 'Amavasya', type: 'amavasya' },
  '2026-09-07': { nameOr: 'ପୂର୍ଣ୍ଣିମା', nameEn: 'Purnima', type: 'purnima' },
  '2026-09-21': { nameOr: 'ମହାଳୟା ଅମାବାସ୍ୟା', nameEn: 'Mahalaya Amavasya', type: 'special' },
  '2026-10-25': { nameOr: 'କୁମାର ପୂର୍ଣ୍ଣିମା', nameEn: 'Kumar Purnima', type: 'special' },
  '2026-11-08': { nameOr: 'ଦୀପାବଳି ଅମାବାସ୍ୟା', nameEn: 'Diwali Amavasya', type: 'special' },
  '2026-11-24': { nameOr: 'କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା', nameEn: 'Kartika Purnima (Bali Yatra)', type: 'special' },
  '2026-12-04': { nameOr: 'ପୂର୍ଣ୍ଣିମା', nameEn: 'Purnima', type: 'purnima' },
  '2026-12-19': { nameOr: 'ଅମାବାସ୍ୟା', nameEn: 'Amavasya', type: 'amavasya' },
  // Ekadashis
  '2026-01-10': { nameOr: 'ଏକାଦଶୀ', nameEn: 'Ekadashi', type: 'ekadashi' },
  '2026-01-25': { nameOr: 'ଏକାଦଶୀ', nameEn: 'Ekadashi', type: 'ekadashi' },
  '2026-02-09': { nameOr: 'ଏକାଦଶୀ', nameEn: 'Ekadashi', type: 'ekadashi' },
  '2026-02-24': { nameOr: 'ଏକାଦଶୀ', nameEn: 'Ekadashi', type: 'ekadashi' },
  '2026-03-11': { nameOr: 'ଏକାଦଶୀ', nameEn: 'Ekadashi', type: 'ekadashi' },
  '2026-03-26': { nameOr: 'ଏକାଦଶୀ', nameEn: 'Ekadashi', type: 'ekadashi' },
};

/* ── Panjika Links ── */
const PANJIKA_LINKS = [
  {
    title: 'Odia Panjika (Annual)',
    titleOr: 'ଓଡ଼ିଆ ପଞ୍ଜିକା',
    description: 'Complete yearly Odia almanac (Kohinoor / Biraja Panji style) with tithis, nakshatras, festivals, and auspicious timings.',
    icon: CalendarIcon,
    url: 'https://www.drikpanchang.com/oriya/oriya-panji.html',
    color: 'from-orange-500 to-red-500',
  },
  {
    title: 'Monthly Odia Calendar',
    titleOr: 'ମାସିକ ଓଡ଼ିଆ କ୍ୟାଲେଣ୍ଡର',
    description: 'Month-by-month Odia calendar with daily tithi, sankranti, Ekadashi, and important Odisha festival dates.',
    icon: CalendarIcon,
    url: 'https://www.drikpanchang.com/oriya/oriya-month-panji.html',
    color: 'from-violet-500 to-purple-600',
  },
];

/* ── Major Festivals Dataset ── */
interface Festival {
  id: string;
  name: string;
  nameOr: string;
  description: string;
  externalUrl: string;
  monthEn: string;
  monthOr: string;
  icon: React.ComponentType<{ className?: string }>;
  communityIds: string[];
  image?: string;
}

const MAJOR_FESTIVALS: Festival[] = [
  {
    id: 'rath-yatra',
    name: 'Rath Yatra (Car Festival)',
    nameOr: 'ରଥଯାତ୍ରା',
    description: 'The grandest festival of Odisha dedicated to Lord Jagannath, Balabhadra, and Subhadra. Celebrated across Tamil Nadu with chariot processions, bhajans, and Mahaprasad distribution.',
    externalUrl: 'https://en.wikipedia.org/wiki/Ratha_Yatra_(Puri)',
    monthEn: 'Ashadha (Jun/Jul)',
    monthOr: 'ଆଷାଢ଼',
    icon: Sparkles,
    communityIds: ['1', 'web-2', 'fb-1', 'ig-1', 'fb-2', '6', 'ig-4', 'web-1'],
    image: '/images/rath_yatra_puri.png',
  },
  {
    id: 'pana-sankranti',
    name: 'Pana Sankranti (Odia New Year)',
    nameOr: 'ପଣା ସଂକ୍ରାନ୍ତି',
    description: 'Maha Vishuba Sankranti marks the traditional Odia New Year, celebrated with spiced sweet Pana drink, temple visits, Hanuman Jayanti, and warm greetings of Subha Nababarsha.',
    externalUrl: 'https://en.wikipedia.org/wiki/Pana_Sankranti',
    monthEn: 'Baisakha (Apr 14)',
    monthOr: 'ବୈଶାଖ',
    icon: Sprout,
    communityIds: ['1', '5', '6', 'fb-1', 'fb-2', 'web-1'],
    image: '/images/odia_festive_sweets.png',
  },
  {
    id: 'raja-parba',
    name: 'Raja Parba',
    nameOr: 'ରଜ ପର୍ବ',
    description: 'A unique three-day festival of Odisha celebrating womanhood and Mother Earth (Bhudevi), marked by decorated swings (Doli), traditional Poda Pitha, new clothes, and festive gatherings.',
    externalUrl: 'https://en.wikipedia.org/wiki/Raja_Parba',
    monthEn: 'Jyestha / Ashadha (Jun)',
    monthOr: 'ଜ୍ୟେଷ୍ଠ / ଆଷାଢ଼',
    icon: PartyPopper,
    communityIds: ['2', '5', 'ig-3', 'fb-1', 'fb-2'],
    image: '/images/odia_festive_sweets.png',
  },
  {
    id: 'nuakhai',
    name: 'Nuakhai',
    nameOr: 'ନୂଆଖାଇ',
    description: 'The beloved harvest festival of Western Odisha celebrating the first grain of the season (Nabanna), marked by family reunions, Nuakhai Juhar greetings, and Sambalpuri cultural programs.',
    externalUrl: 'https://en.wikipedia.org/wiki/Nuakhai',
    monthEn: 'Bhadraba (Aug/Sep)',
    monthOr: 'ଭାଦ୍ରବ',
    icon: Coins,
    communityIds: ['1', 'fb-1', 'fb-2', '4'],
    image: '/images/odia_festive_sweets.png',
  },
  {
    id: 'bali-yatra',
    name: 'Bali Yatra & Kartika Purnima',
    nameOr: 'ବାଲିଯାତ୍ରା ଓ କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା',
    description: 'Commemorating the glorious maritime heritage of ancient Kalinga mariners (Sadhabas), celebrated with Boita Bandana (floating miniature boats) at dawn and lively community fairs.',
    externalUrl: 'https://en.wikipedia.org/wiki/Bali_Jatra',
    monthEn: 'Kartika (Nov)',
    monthOr: 'କାର୍ତ୍ତିକ',
    icon: Flame,
    communityIds: ['1', 'web-2', 'fb-1', 'fb-2', '6'],
    image: '/images/jagannath_temple_puri.png',
  },
  {
    id: 'utkala-dibasa',
    name: 'Utkala Dibasa (Odisha Day)',
    nameOr: 'ଉତ୍କଳ ଦିବସ',
    description: 'Celebrated every April 1 to commemorate the formation of Odisha as a separate state in 1936, featuring Odissi dance, Odia literature recitations, and cultural honors.',
    externalUrl: 'https://en.wikipedia.org/wiki/Odisha_Day',
    monthEn: 'April 1',
    monthOr: 'ଚୈତ୍ର (୧ ଏପ୍ରିଲ)',
    icon: Feather,
    communityIds: ['2', '5', 'ig-3', 'fb-1'],
    image: '/images/odia_culture_hero.png',
  },
];

function getEventImage(title: string, category: string): string | null {
  const t = title.toLowerCase();
  if (t.includes('rath') || t.includes('jagannath') || t.includes('durga') || t.includes('dussehra')) {
    return '/images/rath_yatra_puri.png';
  }
  if (t.includes('raja') || t.includes('nuakhai') || t.includes('pana') || t.includes('new year') || t.includes('pitha') || t.includes('cooking') || t.includes('food festival') || t.includes('makar') || t.includes('kumar')) {
    return '/images/odia_festive_sweets.png';
  }
  if (t.includes('bali') || t.includes('kartika') || t.includes('boita') || t.includes('diwali') || t.includes('deepavali') || t.includes('janmashtami') || t.includes('temple') || t.includes('heritage')) {
    return '/images/jagannath_temple_puri.png';
  }
  if (t.includes('utkala') || t.includes('odisha') || t.includes('odissi') || t.includes('literature') || t.includes('film') || t.includes('drama') || t.includes('music') || t.includes('sambalpuri') || t.includes('networking')) {
    return '/images/odia_culture_hero.png';
  }
  if (t.includes('sports') || t.includes('cricket') || t.includes('football') || t.includes('game')) {
    return '/images/odia_sports_event.png';
  }
  if (t.includes('meet') || t.includes('mixer') || t.includes('orientation') || t.includes('picnic')) {
    return '/images/odia_community_meetup.png';
  }
  if (category === 'festival' || category === 'religious') {
    return '/images/rath_yatra_puri.png';
  }
  if (category === 'cultural') {
    return '/images/odia_culture_hero.png';
  }
  if (category === 'social') {
    return '/images/odia_community_meetup.png';
  }
  return '/images/odia_community_meetup.png';
}

function getFestivalsForDate(date: Date, firestoreEvents: CommunityEvent[] = []) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const ymd = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const oDate = convertToOdiaDate(date);
  const festivals: { name: string; nameOr?: string; id: string; url: string }[] = [];

  if (oDate.month === 1 && oDate.day === 1) {
    festivals.push({ name: 'Pana Sankranti / Odia New Year', nameOr: 'ପଣା ସଂକ୍ରାନ୍ତି', id: 'pana-sankranti', url: 'https://en.wikipedia.org/wiki/Pana_Sankranti' });
  }
  if (m === 4 && d === 1) {
    festivals.push({ name: 'Utkala Dibasa (Odisha Day)', nameOr: 'ଉତ୍କଳ ଦିବସ', id: 'utkala-dibasa', url: 'https://en.wikipedia.org/wiki/Odisha_Day' });
  }

  // Lunar/Gregorian-mapped Odisha festivals (for 2026)
  if (ymd === '2026-01-14') festivals.push({ name: 'Makar Sankranti', nameOr: 'ମକର ସଂକ୍ରାନ୍ତି', id: 'makar-sankranti', url: 'https://en.wikipedia.org/wiki/Makar_Sankranti' });
  if (ymd === '2026-01-23') festivals.push({ name: 'Saraswati Puja (Basant Panchami)', nameOr: 'ବସନ୍ତ ପଞ୍ଚମୀ', id: 'saraswati-puja', url: 'https://en.wikipedia.org/wiki/Vasant_Panchami' });
  if (ymd === '2026-03-03') festivals.push({ name: 'Dola Purnima / Holi', nameOr: 'ଦୋଳ ପୂର୍ଣ୍ଣିମା', id: 'dola-purnima', url: 'https://en.wikipedia.org/wiki/Dola_Purnima' });
  if (ymd === '2026-04-14') festivals.push({ name: 'Pana Sankranti (Odia New Year)', nameOr: 'ପଣା ସଂକ୍ରାନ୍ତି', id: 'pana-sankranti', url: 'https://en.wikipedia.org/wiki/Pana_Sankranti' });
  if (ymd === '2026-06-14') festivals.push({ name: 'Pahili Raja', nameOr: 'ପହିଲି ରଜ', id: 'raja-parba', url: 'https://en.wikipedia.org/wiki/Raja_Parba' });
  if (ymd === '2026-06-15') festivals.push({ name: 'Raja Sankranti', nameOr: 'ରଜ ସଂକ୍ରାନ୍ତି', id: 'raja-parba', url: 'https://en.wikipedia.org/wiki/Raja_Parba' });
  if (ymd === '2026-06-16') festivals.push({ name: 'Basi Raja', nameOr: 'ବାସି ରଜ', id: 'raja-parba', url: 'https://en.wikipedia.org/wiki/Raja_Parba' });
  if (ymd === '2026-06-29') festivals.push({ name: 'Snana Purnima', nameOr: 'ସ୍ନାନ ପୂର୍ଣ୍ଣିମା', id: 'rath-yatra', url: 'https://en.wikipedia.org/wiki/Snana_Yatra' });
  if (ymd === '2026-07-16') festivals.push({ name: 'Rath Yatra', nameOr: 'ରଥଯାତ୍ରା', id: 'rath-yatra', url: 'https://en.wikipedia.org/wiki/Ratha_Yatra_(Puri)' });
  if (ymd === '2026-07-24') festivals.push({ name: 'Bahuda Yatra', nameOr: 'ବାହୁଡ଼ା ଯାତ୍ରା', id: 'rath-yatra', url: 'https://en.wikipedia.org/wiki/Ratha_Yatra_(Puri)' });
  if (ymd === '2026-08-28') festivals.push({ name: 'Gamha Purnima', nameOr: 'ଗହ୍ମା ପୂର୍ଣ୍ଣିମା', id: 'gamha-purnima', url: 'https://en.wikipedia.org/wiki/Gamha_Purnima' });
  if (ymd === '2026-09-04') festivals.push({ name: 'Janmashtami', nameOr: 'ଜନ୍ମାଷ୍ଟମୀ', id: 'janmashtami', url: 'https://en.wikipedia.org/wiki/Krishna_Janmashtami' });
  if (ymd === '2026-09-15') festivals.push({ name: 'Nuakhai', nameOr: 'ନୂଆଖାଇ', id: 'nuakhai', url: 'https://en.wikipedia.org/wiki/Nuakhai' });
  if (ymd === '2026-10-20') festivals.push({ name: 'Dusshera / Vijayadashami', nameOr: 'ଦଶହରା', id: 'dusshera', url: 'https://en.wikipedia.org/wiki/Vijayadashami' });
  if (ymd === '2026-10-25') festivals.push({ name: 'Kumar Purnima', nameOr: 'କୁମାର ପୂର୍ଣ୍ଣିମା', id: 'kumar-purnima', url: 'https://en.wikipedia.org/wiki/Kumar_Purnima' });
  if (ymd === '2026-11-08') festivals.push({ name: 'Diwali / Deepavali', nameOr: 'ଦୀପାବଳି', id: 'diwali', url: 'https://en.wikipedia.org/wiki/Diwali' });
  if (ymd === '2026-11-24') festivals.push({ name: 'Kartika Purnima / Bali Yatra', nameOr: 'ବାଲିଯାତ୍ରା', id: 'bali-yatra', url: 'https://en.wikipedia.org/wiki/Bali_Jatra' });

  // Also check if any firestoreEvents match
  firestoreEvents.forEach(e => {
    if (e.event_date === ymd) {
      festivals.push({
        name: e.title,
        id: 'event-' + e.id,
        url: '#'
      });
    }
  });
  
  const seen = new Set();
  return festivals.filter(f => {
    const isDup = seen.has(f.name);
    seen.add(f.name);
    return !isDup;
  });
}

function getPlatformIcon(platform?: string) {
  switch (platform) {
    case 'whatsapp':
      return <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />;
    case 'telegram':
      return <Send className="w-3.5 h-3.5 text-sky-500" />;
    case 'facebook':
      return <FacebookIcon className="w-3.5 h-3.5 text-blue-600" />;
    case 'instagram':
      return <InstagramIcon className="w-3.5 h-3.5 text-pink-600" />;
    case 'linkedin':
      return <LinkedinIcon className="w-3.5 h-3.5 text-blue-700" />;
    default:
      return <Globe className="w-3.5 h-3.5 text-text-muted" />;
  }
}



export default function EventsPage() {
  const { data: firestoreEvents } = useFirestore<CommunityEvent>('events');
  const { data: firestoreGroups } = useFirestore<CommunityGroup>('community_groups');

  const { profile } = useAuth();
  const isAdmin = canAccess(profile?.role || 'user', profile?.permissions, 'events', 'edit');
  
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CommunityEvent | undefined>(undefined);

  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [festivalSearch, setFestivalSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'events' | 'panjika' | 'annual' | 'converter'>('events');

  // Selected festival state
  const [selectedFestivalId, setSelectedFestivalId] = useState<string | null>(null);

  // Calendar states
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(6); // July (0-indexed)
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<Date | null>(() => new Date());

  // Date converter state
  const [converterDate, setConverterDate] = useState(() => {
    const now = new Date();
    return now.toISOString().split('T')[0];
  });

  // Annual calendar filters
  const [annualCommunityFilter, setAnnualCommunityFilter] = useState('');
  const [annualCategoryFilter, setAnnualCategoryFilter] = useState('');
  const [annualCityFilter, setAnnualCityFilter] = useState('');
  const [annualSearchQuery, setAnnualSearchQuery] = useState('');
  const [highlightedEventId, setHighlightedEventId] = useState<string | null>(null);

  const navigateToAnnualEvent = (event: CommunityEvent) => {
    setActiveTab('annual');
    setHighlightedEventId(event.id);

    // Clear filters that might hide the target event
    setAnnualCommunityFilter('');
    setAnnualCategoryFilter('');
    setAnnualCityFilter('');
    setAnnualSearchQuery('');

    setTimeout(() => {
      const el = document.getElementById(`annual-event-${event.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (event.event_date) {
        const monthIndex = parseInt(event.event_date.split('-')[1]) - 1;
        const monthEl = document.getElementById(`month-${monthIndex}`);
        if (monthEl) {
          monthEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 150);

    setTimeout(() => {
      setHighlightedEventId((prev) => (prev === event.id ? null : prev));
    }, 4000);
  };

  const filteredFestivals = useMemo(() => {
    if (!festivalSearch.trim()) return MAJOR_FESTIVALS;
    const q = festivalSearch.toLowerCase().trim();
    return MAJOR_FESTIVALS.filter(f => 
      f.name.toLowerCase().includes(q) ||
      f.nameOr.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q) ||
      f.monthEn.toLowerCase().includes(q) ||
      f.monthOr.toLowerCase().includes(q)
    );
  }, [festivalSearch]);

  const selectedFestival = useMemo(() => {
    if (!selectedFestivalId) return null;
    return MAJOR_FESTIVALS.find(f => f.id === selectedFestivalId) || null;
  }, [selectedFestivalId]);

  const celebratingCommunities = useMemo(() => {
    if (!selectedFestival) return [];
    return firestoreGroups.filter(group => selectedFestival.communityIds.includes(group.id));
  }, [selectedFestival, firestoreGroups]);

  const odiaDate = useMemo(() => {
    const d = new Date(converterDate + 'T12:00:00');
    if (isNaN(d.getTime())) return null;
    return convertToOdiaDate(d);
  }, [converterDate]);

  // Today's Odia date
  const todayOdia = useMemo(() => convertToOdiaDate(new Date()), []);

  const filtered = useMemo(() => {
    return firestoreEvents.filter((e) => {
      if (city && e.city !== city) return false;
      if (category && e.category !== category) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = (e.title || '').toLowerCase().includes(q);
        const matchDesc = (e.description || '').toLowerCase().includes(q);
        const matchVenue = (e.venue || '').toLowerCase().includes(q);
        const matchCity = (e.city || '').toLowerCase().includes(q);
        const matchOrganizer = (e.organizer || '').toLowerCase().includes(q);
        const matchCategory = (e.category || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchVenue && !matchCity && !matchOrganizer && !matchCategory) {
          return false;
        }
      }
      return true;
    });
  }, [city, category, searchQuery, firestoreEvents]);

  // Calendar calculations
  const daysInMonth = useMemo(() => {
    return new Date(currentYear, currentMonth + 1, 0).getDate();
  }, [currentYear, currentMonth]);

  const startDayOfWeek = useMemo(() => {
    return new Date(currentYear, currentMonth, 1).getDay();
  }, [currentYear, currentMonth]);

  const calendarCells = useMemo(() => {
    const cells = [];
    
    // Padding for days before the 1st of the month
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push({ date: null, isCurrentMonth: false, odiaDate: null, festivals: [], observance: null });
    }
    
    // Calendar days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const oDate = convertToOdiaDate(date);
      const festivals = getFestivalsForDate(date, firestoreEvents);
      const ymd = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const observance = ODIA_OBSERVANCES[ymd] || null;
      cells.push({
        date,
        isCurrentMonth: true,
        odiaDate: oDate,
        festivals,
        observance,
      });
    }
    
    return cells;
  }, [currentYear, currentMonth, startDayOfWeek, daysInMonth, firestoreEvents]);

  // Annual calendar — events grouped by month
  const annualEvents = useMemo(() => {
    const filteredEvents = firestoreEvents.filter(e => {
      if (annualCommunityFilter && e.community_group_id !== annualCommunityFilter) return false;
      if (annualCategoryFilter && e.category !== annualCategoryFilter) return false;
      if (annualCityFilter && e.city !== annualCityFilter) return false;
      if (annualSearchQuery.trim()) {
        const q = annualSearchQuery.toLowerCase().trim();
        const matchTitle = (e.title || '').toLowerCase().includes(q);
        const matchDesc = (e.description || '').toLowerCase().includes(q);
        const matchVenue = (e.venue || '').toLowerCase().includes(q);
        const matchCity = (e.city || '').toLowerCase().includes(q);
        const matchOrganizer = (e.organizer || '').toLowerCase().includes(q);
        const matchCategory = (e.category || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchVenue && !matchCity && !matchOrganizer && !matchCategory) {
          return false;
        }
      }
      return true;
    });

    // Group by month
    const grouped: Record<number, typeof filteredEvents> = {};
    for (let i = 0; i < 12; i++) grouped[i] = [];
    
    filteredEvents.forEach(e => {
      if (e.event_date) {
        const month = parseInt(e.event_date.split('-')[1]) - 1;
        if (grouped[month]) grouped[month].push(e);
      }
    });

    // Sort each month by date
    Object.keys(grouped).forEach(m => {
      grouped[parseInt(m)].sort((a, b) => (a.event_date || '').localeCompare(b.event_date || ''));
    });

    return grouped;
  }, [annualCommunityFilter, annualCategoryFilter, annualCityFilter, annualSearchQuery, firestoreEvents]);

  // Unique community groups in events for filter
  const communityGroupsInEvents = useMemo(() => {
    const ids = new Set(firestoreEvents.map(e => e.community_group_id).filter(Boolean));
    return firestoreGroups.filter(g => ids.has(g.id));
  }, [firestoreEvents, firestoreGroups]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <div className="bg-white border-b border-border">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-2 text-sm text-text-muted mb-4">
            <Link href="/" className="hover:text-primary">Home</Link><span>/</span>
            <Link href="/community/groups" className="hover:text-primary">Community</Link><span>/</span>
            <span className="text-text-primary font-medium">Events & Festivals</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-text-primary">Events & Festivals</h1>
          <p className="mt-2 text-text-muted">Celebrate Odia culture — Panjika, calendar tools, community events, and annual festival calendar.</p>

          {/* ── Today's Odia Date Banner ── */}
          <div className="mt-5 p-4 bg-amber-50 rounded-2xl border border-amber-200/50 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-surface border border-border/40 flex items-center justify-center text-primary shrink-0 shadow-sm">
                <CalendarIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-amber-700 uppercase tracking-wider">Today&apos;s Odia Date</p>
                <p className="text-lg font-bold text-text-primary odia-text">
                  {toOdiaDigits(todayOdia.day)} {ODIA_MONTHS[todayOdia.month - 1]}, {toOdiaDigits(todayOdia.year)} ଓଡ଼ିଆ ସନ
                </p>
                <p className="text-xs text-text-muted">
                  {ODIA_DAYS_EN[todayOdia.dayOfWeek]}, {todayOdia.day} {ODIA_MONTHS_EN[todayOdia.month - 1]} {todayOdia.year} OS
                </p>
              </div>
            </div>
          </div>

          {/* ── Tab Navigation ── */}
          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { key: 'events' as const, label: 'Events & Festivals', icon: PartyPopper },
              { key: 'panjika' as const, label: 'Odia Panjika', icon: CalendarIcon },
              { key: 'annual' as const, label: 'Annual Calendar', icon: ListOrdered },
              { key: 'converter' as const, label: 'Date Converter', icon: Globe },
            ].map((tab) => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all cursor-pointer flex items-center gap-2 ${
                    activeTab === tab.key
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-white text-text-primary border border-border hover:border-primary'
                  }`}
                >
                  <TabIcon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ═══════════════ EVENTS & FESTIVALS TAB ═══════════════ */}
        {activeTab === 'events' && (
          <div className="space-y-10 animate-fade-in">
            {/* Major Odia Festivals Card Grid */}
            <div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-2xl font-bold font-display text-text-primary flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-primary shrink-0" /> Explore Major Odia Festivals
                  </h2>
                  <p className="text-sm text-text-muted mt-1">
                    Select a festival below to see celebrating communities and visit related pages.
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative min-w-[200px] sm:w-60">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                    <input
                      type="text"
                      value={festivalSearch}
                      onChange={(e) => setFestivalSearch(e.target.value)}
                      placeholder="Search festivals..."
                      className="w-full pl-9 pr-8 py-2 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                    {festivalSearch && (
                      <button
                        onClick={() => setFestivalSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-0.5"
                        aria-label="Clear festival search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {selectedFestivalId && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedFestivalId(null)}
                      className="self-start md:self-auto cursor-pointer"
                    >
                      Clear Selection
                    </Button>
                  )}
                </div>
              </div>

              {filteredFestivals.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredFestivals.map((fest) => {
                    const isSelected = selectedFestivalId === fest.id;
                    return (
                      <button
                        key={fest.id}
                        onClick={() => setSelectedFestivalId(isSelected ? null : fest.id)}
                        className={`p-5 rounded-2xl border text-left transition-all duration-300 relative overflow-hidden group cursor-pointer ${
                          isSelected 
                            ? 'border-primary ring-2 ring-primary/20 bg-amber-50/60' 
                            : 'border-border bg-white hover:border-primary/50 hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${
                            isSelected ? 'bg-primary text-white' : 'bg-surface text-primary group-hover:scale-110 transition-transform'
                          }`}>
                            {(() => {
                              const Icon = festivalIcons[fest.id] || Sparkles;
                              return <Icon className="w-5 h-5" />;
                            })()}
                          </div>
                          
                          <div className="flex-1">
                            <h3 className="font-bold text-text-primary group-hover:text-primary transition-colors">
                              {fest.name}
                            </h3>
                            <p className="text-xs odia-text text-text-muted mt-0.5">{fest.nameOr}</p>
                            <p className="text-xs text-text-muted mt-2 font-medium bg-surface px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-primary shrink-0" /> <span>{fest.monthEn}</span>
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-text-muted">
                          <span className="font-semibold text-primary flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" /> Celebrated by {fest.communityIds.length} Communities
                          </span>
                          
                          <span className="text-[10px] uppercase font-bold tracking-wider text-text-muted group-hover:text-primary transition-colors">
                            {isSelected ? 'Selected' : 'View Info'} →
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 bg-white rounded-2xl border border-border p-6">
                  <p className="text-sm font-semibold text-text-primary">No festivals match &quot;{festivalSearch}&quot;</p>
                  <p className="text-xs text-text-muted mt-1">Try searching by festival name like Rath Yatra, Raja, Nuakhai, or Utkala Dibasa.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFestivalSearch('')}
                    className="mt-3 text-xs"
                  >
                    Clear Search
                  </Button>
                </div>
              )}

              {/* Festival Details Card */}
              {selectedFestival && (
                <Card className="mt-6 p-6 border-amber-200 bg-amber-50/10 animate-fade-in">
                  <div className="flex flex-col lg:flex-row gap-6 justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        {(() => {
                          const Icon = festivalIcons[selectedFestival.id] || Sparkles;
                          return (
                            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                              <Icon className="w-6 h-6" />
                            </div>
                          );
                        })()}
                        <div>
                          <h3 className="text-xl font-bold text-text-primary">{selectedFestival.name}</h3>
                          <p className="text-sm odia-text text-primary font-medium">{selectedFestival.nameOr} • Month of {selectedFestival.monthOr}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-col md:flex-row gap-5 items-start">
                        {selectedFestival.image && (
                          <div className="w-full md:w-60 shrink-0 aspect-[4/3] rounded-2xl overflow-hidden border border-border/80 shadow-sm bg-white">
                            <img 
                              src={selectedFestival.image} 
                              alt={selectedFestival.name} 
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <p className="text-sm text-text-muted leading-relaxed flex-1">
                          {selectedFestival.description}
                        </p>
                      </div>
                      
                      {/* REDIRECT LINKS */}
                      <div className="mt-5 flex flex-wrap gap-3">
                        <a
                          href={selectedFestival.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary/90 shadow-md transition-all group"
                        >
                          Learn More <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                        <button
                          onClick={() => setActiveTab('annual')}
                          className="inline-flex items-center gap-2 bg-white text-primary border-2 border-primary px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary/5 shadow-sm transition-all cursor-pointer"
                        >
                          <CalendarIcon className="w-4 h-4" /> View Annual Calendar <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="lg:w-96 border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-6">
                      <h4 className="font-bold text-text-primary text-sm flex items-center gap-1.5 mb-3">
                        <Users className="w-4 h-4 text-primary" /> Celebrating Communities ({celebratingCommunities.length})
                      </h4>
                      
                      <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                        {celebratingCommunities.map((group) => (
                          <div key={group.id} className="p-3 rounded-xl border border-border bg-white hover:border-primary/40 transition-colors flex items-center justify-between gap-3">
                            <div>
                              <h5 className="font-semibold text-xs text-text-primary">{group.name}</h5>
                              <div className="flex items-center gap-1.5 mt-1 text-[10px] text-text-muted">
                                {getPlatformIcon(group.platform)}
                                <span className="capitalize">{group.platform}</span>
                                {group.city && <span>• {group.city}</span>}
                              </div>
                            </div>
                            
                            <div className="flex gap-1.5">
                              <Link
                                href="/community/groups"
                                className="px-2.5 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-[10px] font-bold text-primary transition-all whitespace-nowrap"
                              >
                                View Group
                              </Link>
                              <a
                                href={group.join_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 rounded-lg bg-surface hover:bg-primary/10 hover:text-primary border border-border hover:border-primary/30 text-[10px] font-bold text-text-primary transition-all whitespace-nowrap"
                              >
                                Join
                              </a>
                            </div>
                          </div>
                        ))}
                        
                        {celebratingCommunities.length === 0 && (
                          <p className="text-xs text-text-muted italic">No specific community groups listed for this festival.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              )}
            </div>

            {/* Upcoming Community Events Section */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-4">
                <h2 className="text-2xl font-bold font-display text-text-primary flex items-center gap-2">
                  <PartyPopper className="w-6 h-6 text-primary shrink-0" /> All Community Events & Celebrations
                </h2>
                {isAdmin && (
                  <Button variant="primary" onClick={() => { setEditingEvent(undefined); setAdminDialogOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" /> Add Event
                  </Button>
                )}
              </div>
              <p className="text-sm text-text-muted mb-6">Events from all community groups across Tamil Nadu. Click on any event to view its community group.</p>

              {/* Search & Filters */}
              <div className="bg-white p-4 rounded-2xl border border-border mb-6 shadow-sm">
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                  {/* Search Input */}
                  <div className="relative flex-1 min-w-[240px]">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search events by title, organizer, venue, or keyword..."
                      className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-border bg-surface/40 hover:bg-white focus:bg-white text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors cursor-pointer p-0.5"
                        aria-label="Clear search"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* City dropdown */}
                  <div className="w-full md:w-48">
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-white text-sm text-text-primary cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                      <option value="">All Cities</option>
                      {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  {/* Category dropdown */}
                  <div className="w-full md:w-44">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-white text-sm text-text-primary cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                      <option value="">All Categories</option>
                      <option value="festival">Festival</option>
                      <option value="cultural">Cultural</option>
                      <option value="social">Social</option>
                      <option value="religious">Religious</option>
                    </select>
                  </div>

                  {/* Clear all filters button */}
                  {(searchQuery || city || category) && (
                    <button
                      onClick={() => { setSearchQuery(''); setCity(''); setCategory(''); }}
                      className="px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>

                {/* Filter info indicator */}
                <div className="mt-3 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between text-xs text-text-muted gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>Showing <strong className="text-text-primary">{filtered.length}</strong> of {firestoreEvents.length} events</span>
                    {searchQuery && (
                      <span className="bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-md flex items-center gap-1">
                        Search: &quot;{searchQuery}&quot;
                        <button onClick={() => setSearchQuery('')} className="hover:text-primary/70"><X className="w-3 h-3" /></button>
                      </span>
                    )}
                    {city && (
                      <span className="bg-surface text-text-primary border border-border px-2 py-0.5 rounded-md flex items-center gap-1">
                        City: {city}
                        <button onClick={() => setCity('')} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                      </span>
                    )}
                    {category && (
                      <span className="bg-surface text-text-primary border border-border px-2 py-0.5 rounded-md capitalize flex items-center gap-1">
                        Category: {category}
                        <button onClick={() => setCategory('')} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map((event) => {
                  const communityGroup = event.community_group_id ? firestoreGroups.find((g: any) => g.id === event.community_group_id) : null;
                  return (
                    <Card key={event.id} className="group overflow-hidden p-0 bg-white hover:shadow-lg transition-shadow">
                      <div className="h-36 overflow-hidden bg-amber-50 flex items-center justify-center relative">
                        {(() => {
                          const img = event.image_url || getEventImage(event.title, event.category || '');
                          if (img) {
                            return (
                              <img 
                                src={img} 
                                alt={event.title} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                              />
                            );
                          }
                          const Icon = categoryIcons[event.category || 'festival'] || PartyPopper;
                          return <Icon className="w-14 h-14 text-primary/20" />;
                        })()}
                        <div className="absolute top-3 left-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${categoryColors[event.category || 'festival']}`}>
                            {event.category}
                          </span>
                        </div>
                        {communityGroup && (
                          <div className="absolute top-3 right-3">
                            <Link
                              href="/community/groups"
                              className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-primary border border-primary/20 hover:bg-primary hover:text-white transition-all flex items-center gap-1 shadow-sm"
                            >
                              {getPlatformIcon(communityGroup.platform)}
                              {communityGroup.name.length > 20 ? communityGroup.name.substring(0, 20) + '...' : communityGroup.name}
                            </Link>
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <div className="flex justify-between items-start">
                          <h3 className="text-lg font-bold text-text-primary group-hover:text-primary transition-colors">{event.title}</h3>
                          {isAdmin && (
                            <button 
                              onClick={(e) => { e.preventDefault(); setEditingEvent(event); setAdminDialogOpen(true); }}
                              className="p-1.5 text-text-muted hover:bg-primary/10 hover:text-primary rounded-lg transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <div className="space-y-2 mt-3 text-sm text-text-muted">
                          <div className="flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-primary" />{event.event_date ? new Date(event.event_date + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'TBA'}</div>
                          <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" />{event.venue}, {event.city}</div>
                          <div className="flex items-center gap-2"><User className="w-4 h-4 text-primary" />{event.organizer}</div>
                        </div>
                        {event.description && <p className="mt-3 text-sm text-text-muted line-clamp-2">{event.description}</p>}
                        
                        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between gap-2">
                          {event.contact && (
                            <a href={`tel:${event.contact}`} className="inline-flex items-center gap-1.5 text-sm text-primary font-medium hover:underline">
                              <Phone className="w-3.5 h-3.5" /> Contact
                            </a>
                          )}
                          <div className="flex gap-2 ml-auto">
                            {communityGroup && (
                              <Link
                                href="/community/groups"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-colors"
                              >
                                <Users className="w-3 h-3" /> View Group
                              </Link>
                            )}
                            <button
                              onClick={() => navigateToAnnualEvent(event)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface text-text-primary text-xs font-bold hover:bg-primary/10 hover:text-primary border border-border transition-colors cursor-pointer"
                            >
                              <CalendarIcon className="w-3.5 h-3.5" /> Calendar
                            </button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
              {filtered.length === 0 && (
                <div className="text-center py-16 bg-white rounded-2xl border border-border p-6">
                  <div className="flex justify-center mb-4 text-primary/40">
                    <PartyPopper className="w-14 h-14" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-text-primary">No events found</h3>
                  <p className="text-text-muted max-w-md mx-auto text-sm">
                    {searchQuery || city || category
                      ? 'No events match your current search and filter criteria. Try searching with different keywords or clearing filters.'
                      : 'Check back soon or try different filters.'}
                  </p>
                  {(searchQuery || city || category) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => { setSearchQuery(''); setCity(''); setCategory(''); }}
                      className="mt-4"
                    >
                      Clear All Filters
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══════════════ PANJIKA TAB — DUAL CALENDAR ═══════════════ */}
        {activeTab === 'panjika' && (
          <div className="space-y-8 animate-fade-in">
            {/* Panjika Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PANJIKA_LINKS.map((panjika) => (
                <a
                  key={panjika.title}
                  href={panjika.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <div className="relative overflow-hidden rounded-2xl border border-border bg-white hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-surface border border-border/40 flex items-center justify-center text-primary shrink-0 shadow-sm group-hover:scale-105 transition-all">
                          <CalendarIcon className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-text-primary group-hover:text-primary transition-colors">{panjika.title}</h3>
                          <p className="text-sm odia-text text-text-muted mt-0.5">{panjika.titleOr}</p>
                          <p className="text-sm text-text-muted mt-2 leading-relaxed">{panjika.description}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center gap-2 text-primary text-sm font-semibold">
                        Open Panjika <ExternalLink className="w-4 h-4" />
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {/* ── DUAL CALENDAR ── */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-text-primary flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-primary shrink-0" /> Monthly Calendar — English & Odia
                  </h3>
                  <p className="text-xs text-text-muted mt-1">
                    Both English (Gregorian) and Odia (ଓଡ଼ିଆ) calendars showing the same month. Festivals and observances highlighted.
                  </p>
                </div>
                
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={handlePrevMonth}
                    className="p-2.5 rounded-xl border border-border bg-white hover:bg-surface text-text-primary transition-all cursor-pointer shadow-sm hover:border-primary/30"
                    aria-label="Previous Month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="text-center min-w-[160px]">
                    <p className="text-sm font-bold text-text-primary">{ENGLISH_MONTHS[currentMonth]} {currentYear}</p>
                    <p className="text-xs odia-text text-primary font-semibold">
                      {ODIA_MONTHS[convertToOdiaDate(new Date(currentYear, currentMonth, 15)).month - 1]} {toOdiaDigits(convertToOdiaDate(new Date(currentYear, currentMonth, 15)).year)}
                    </p>
                  </div>
                  <button
                    onClick={handleNextMonth}
                    className="p-2.5 rounded-xl border border-border bg-white hover:bg-surface text-text-primary transition-all cursor-pointer shadow-sm hover:border-primary/30"
                    aria-label="Next Month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* ── Dual Calendar Grid ── */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ENGLISH CALENDAR */}
                <Card className="p-5 bg-white">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border">
                    <div className="w-8 h-8 rounded-lg bg-surface border border-border/40 flex items-center justify-center text-primary text-xs font-extrabold shadow-sm">
                      EN
                    </div>
                    <div>
                      <h4 className="font-bold text-text-primary text-sm">English Calendar</h4>
                      <p className="text-[10px] text-text-muted">{ENGLISH_MONTHS[currentMonth]} {currentYear}</p>
                    </div>
                  </div>
                  
                  {/* Day headers */}
                  <div className="grid grid-cols-7 gap-1 text-center font-semibold text-[10px] text-text-muted mb-1.5">
                    <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
                  </div>
                  
                  {/* Calendar grid */}
                  <div className="grid grid-cols-7 gap-1">
                    {calendarCells.map((cell, index) => {
                      if (!cell.date) {
                        return <div key={`en-empty-${index}`} className="aspect-square bg-surface/30 rounded-lg" />;
                      }
                      const isToday = cell.date.toDateString() === new Date().toDateString();
                      const isSelected = selectedCalendarDay && cell.date.toDateString() === selectedCalendarDay.toDateString();
                      const hasFestivals = cell.festivals.length > 0;
                      const hasObservance = !!cell.observance;
                      
                      return (
                        <button
                          key={`en-${cell.date.toDateString()}`}
                          onClick={() => setSelectedCalendarDay(cell.date)}
                          className={`aspect-square rounded-lg border flex flex-col items-center justify-center text-center transition-all cursor-pointer relative ${
                            isSelected
                              ? 'border-primary ring-2 ring-primary/20 bg-primary/5'
                              : isToday
                                ? 'border-blue-400 bg-blue-50'
                                : hasFestivals
                                  ? 'border-amber-200 bg-amber-50/30 hover:border-amber-400'
                                  : hasObservance
                                    ? 'border-violet-200/50 bg-violet-50/20 hover:border-violet-300'
                                    : 'border-border bg-white hover:border-primary/50'
                          }`}
                        >
                          <span className={`text-sm font-semibold ${isSelected ? 'text-primary' : isToday ? 'text-blue-700' : 'text-text-primary'}`}>
                            {cell.date.getDate()}
                          </span>
                          {hasFestivals && <div className="absolute bottom-0.5 w-1.5 h-1.5 rounded-full bg-amber-500" />}
                          {hasObservance && !hasFestivals && <div className="absolute bottom-0.5 w-1 h-1 rounded-full bg-violet-400" />}
                        </button>
                      );
                    })}
                  </div>
                </Card>

                {/* ODIA CALENDAR */}
                <Card className="p-5 bg-amber-50/30">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-amber-200/50">
                    <div className="w-8 h-8 rounded-lg bg-surface border border-border/40 flex items-center justify-center text-primary text-xs font-extrabold shadow-sm odia-text">
                      ଓ
                    </div>
                    <div>
                      <h4 className="font-bold text-text-primary text-sm odia-text">ଓଡ଼ିଆ ପଞ୍ଜିକା</h4>
                      <p className="text-[10px] text-text-muted odia-text">
                        {ODIA_MONTHS[convertToOdiaDate(new Date(currentYear, currentMonth, 15)).month - 1]}, {toOdiaDigits(convertToOdiaDate(new Date(currentYear, currentMonth, 15)).year)} ଓଡ଼ିଆ ସନ
                      </p>
                    </div>
                  </div>
                  
                  {/* Odia day headers */}
                  <div className="grid grid-cols-7 gap-1 text-center font-semibold text-[10px] text-amber-800/70 mb-1.5 odia-text">
                    {ODIA_DAYS_SHORT.map((day) => (
                      <div key={day}>{day}</div>
                    ))}
                  </div>
                  
                  {/* Odia calendar grid */}
                  <div className="grid grid-cols-7 gap-1">
                    {calendarCells.map((cell, index) => {
                      if (!cell.date || !cell.odiaDate) {
                        return <div key={`bn-empty-${index}`} className="aspect-square bg-amber-50/20 rounded-lg" />;
                      }
                      const isToday = cell.date.toDateString() === new Date().toDateString();
                      const isSelected = selectedCalendarDay && cell.date.toDateString() === selectedCalendarDay.toDateString();
                      const hasFestivals = cell.festivals.length > 0;
                      const hasObservance = !!cell.observance;
                      const isOdiaMonthStart = cell.odiaDate.day === 1;
                      
                      return (
                        <button
                          key={`bn-${cell.date.toDateString()}`}
                          onClick={() => setSelectedCalendarDay(cell.date)}
                          className={`aspect-square rounded-lg border flex flex-col items-center justify-center text-center transition-all cursor-pointer relative ${
                            isSelected
                              ? 'border-primary ring-2 ring-primary/20 bg-primary/5'
                              : isToday
                                ? 'border-orange-400 bg-orange-100/50'
                                : isOdiaMonthStart
                                  ? 'border-red-300 bg-red-50/40 hover:border-red-400'
                                  : hasFestivals
                                    ? 'border-amber-300 bg-amber-100/40 hover:border-amber-400'
                                    : hasObservance
                                      ? 'border-violet-200/50 bg-violet-50/20 hover:border-violet-300'
                                      : 'border-amber-100 bg-white/60 hover:border-amber-300'
                          }`}
                        >
                          <span className={`text-sm font-bold odia-text ${isSelected ? 'text-primary' : isToday ? 'text-orange-700' : isOdiaMonthStart ? 'text-red-600' : 'text-amber-900'}`}>
                            {toOdiaDigits(cell.odiaDate.day)}
                          </span>
                          {isToday && <span className="text-[7px] font-bold text-orange-600 odia-text leading-none">ଆଜି</span>}
                          {isOdiaMonthStart && !isToday && <span className="text-[6px] font-bold text-red-500 odia-text leading-none truncate w-full px-0.5">{ODIA_MONTHS[cell.odiaDate.month - 1]}</span>}
                          {hasFestivals && <div className="absolute bottom-0.5 w-1.5 h-1.5 rounded-full bg-amber-500" />}
                          {hasObservance && !hasFestivals && <div className="absolute bottom-0.5 w-1 h-1 rounded-full bg-violet-400" />}
                        </button>
                      );
                    })}
                  </div>
                </Card>
              </div>

              {/* Selected Day Details Panel */}
              {selectedCalendarDay && (() => {
                const cell = calendarCells.find(c => c.date && c.date.toDateString() === selectedCalendarDay.toDateString());
                if (!cell || !cell.date || !cell.odiaDate) return null;
                const isToday = cell.date.toDateString() === new Date().toDateString();
                const ymd = `${cell.date.getFullYear()}-${String(cell.date.getMonth() + 1).padStart(2, '0')}-${String(cell.date.getDate()).padStart(2, '0')}`;
                const observance = ODIA_OBSERVANCES[ymd];
                return (
                  <div className="mt-6 p-5 border border-amber-200/50 bg-amber-50/30 rounded-2xl animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* English Date */}
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-xl bg-blue-500 flex flex-col items-center justify-center text-white shadow-md shrink-0">
                          <span className="text-lg font-bold leading-none">{cell.date.getDate()}</span>
                          <span className="text-[8px] font-semibold uppercase">{cell.date.toLocaleDateString('en-US', { month: 'short' })}</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-text-primary text-sm flex items-center gap-1.5">
                            {cell.date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                            {isToday && <span className="text-[9px] font-bold uppercase tracking-wider bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full border border-orange-200">Today</span>}
                          </h4>
                          <p className="text-xs text-text-muted mt-0.5">
                            {cell.date.toLocaleDateString('en-IN', { weekday: 'long' })} • {ENGLISH_MONTHS[cell.date.getMonth()]} {cell.date.getFullYear()}
                          </p>
                        </div>
                      </div>
                      
                      {/* Odia Date */}
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-xl bg-orange-500 flex flex-col items-center justify-center text-white shadow-md shrink-0 odia-text">
                          <span className="text-lg font-bold leading-none">{toOdiaDigits(cell.odiaDate.day)}</span>
                          <span className="text-[8px] font-semibold">{ODIA_MONTHS[cell.odiaDate.month - 1].substring(0, 4)}</span>
                        </div>
                        <div>
                          <p className="font-bold text-text-primary text-sm odia-text">
                            {toOdiaDigits(cell.odiaDate.day)} {ODIA_MONTHS[cell.odiaDate.month - 1]}, {toOdiaDigits(cell.odiaDate.year)} ଓଡ଼ିଆ ସନ
                          </p>
                          <p className="text-xs text-text-muted odia-text mt-0.5">
                            {ODIA_DAYS[cell.odiaDate.dayOfWeek]} • {ODIA_MONTHS_EN[cell.odiaDate.month - 1]} {cell.odiaDate.year} OS
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Observances and Festivals */}
                    <div className="mt-4 pt-4 border-t border-amber-200/50 flex flex-wrap gap-2 items-center">
                      {observance && (
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${
                          observance.type === 'purnima' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                          observance.type === 'amavasya' ? 'bg-slate-100 text-slate-700 border-slate-200' :
                          observance.type === 'ekadashi' ? 'bg-violet-100 text-violet-800 border-violet-200' :
                          'bg-amber-100 text-amber-800 border-amber-200'
                        }`}>
                          <span className="odia-text">{observance.nameOr}</span> • {observance.nameEn}
                        </span>
                      )}
                      {cell.festivals.length > 0 ? (
                        cell.festivals.map(f => (
                          <span
                            key={f.name}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>{f.name} {f.nameOr && <span className="odia-text">({f.nameOr})</span>}</span>
                          </span>
                        ))
                      ) : !observance ? (
                        <span className="text-xs text-text-muted italic flex items-center gap-1"><Info className="w-3.5 h-3.5 text-text-muted" /> No major festivals or observances.</span>
                      ) : null}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Odia Months Reference */}
            <Card className="bg-white">
              <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" /> Odia Months (ଓଡ଼ିଆ ମାସ)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {ODIA_MONTHS.map((month, i) => (
                  <div key={month} className="p-3 bg-surface rounded-xl border border-border text-center hover:shadow-md transition-shadow">
                    <p className="text-lg font-bold odia-text text-text-primary">{month}</p>
                    <p className="text-xs text-text-muted mt-1">{ODIA_MONTHS_EN[i]}</p>
                    <p className="text-[10px] text-primary font-semibold mt-0.5">Month {i + 1}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Legend */}
            <Card className="bg-white p-4">
              <h4 className="text-sm font-bold text-text-primary mb-3">Calendar Legend</h4>
              <div className="flex flex-wrap gap-4 text-xs text-text-muted">
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-amber-500" /> Festival / Event</div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-yellow-400" /> <span className="odia-text">ପୂର୍ଣ୍ଣିମା</span> (Full Moon)</div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-slate-400" /> <span className="odia-text">ଅମାବାସ୍ୟା</span> (New Moon)</div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-violet-400" /> <span className="odia-text">ଏକାଦଶୀ</span> (Ekadashi)</div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded border-2 border-red-300 bg-red-50" /> Odia month start</div>
              </div>
            </Card>
          </div>
        )}

        {/* ═══════════════ ANNUAL EVENTS CALENDAR TAB ═══════════════ */}
        {activeTab === 'annual' && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold font-display text-text-primary flex items-center gap-2">
                <CalendarIcon className="w-6 h-6 text-primary shrink-0" /> Annual Events Calendar — {currentYear}
              </h2>
              <p className="text-sm text-text-muted mt-1">
                Complete listing of all community events and festivals throughout the year. Click on any community name to visit their group page.
              </p>
            </div>

            {/* Filters */}
            <Card className="bg-white p-5">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-bold text-text-primary">Filter Events</h3>
              </div>
              <div className="flex flex-col md:flex-row flex-wrap gap-3">
                {/* Search annual events */}
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                  <input
                    type="text"
                    value={annualSearchQuery}
                    onChange={(e) => setAnnualSearchQuery(e.target.value)}
                    placeholder="Search annual events by title, venue, organizer..."
                    className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-border bg-surface/40 hover:bg-white focus:bg-white text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  {annualSearchQuery && (
                    <button
                      onClick={() => setAnnualSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-0.5"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <select value={annualCommunityFilter} onChange={(e) => setAnnualCommunityFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border border-border bg-white text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 min-w-[200px]">
                  <option value="">All Community Groups</option>
                  {communityGroupsInEvents.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
                <select value={annualCategoryFilter} onChange={(e) => setAnnualCategoryFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border border-border bg-white text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="">All Categories</option>
                  <option value="festival">Festival</option>
                  <option value="cultural">Cultural</option>
                  <option value="social">Social</option>
                  <option value="religious">Religious</option>
                </select>
                <select value={annualCityFilter} onChange={(e) => setAnnualCityFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border border-border bg-white text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="">All Cities</option>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {(annualCommunityFilter || annualCategoryFilter || annualCityFilter || annualSearchQuery) && (
                  <button
                    onClick={() => { setAnnualCommunityFilter(''); setAnnualCategoryFilter(''); setAnnualCityFilter(''); setAnnualSearchQuery(''); }}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 transition-colors cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </Card>

            {/* Quick Month Jump */}
            <div className="flex flex-wrap gap-2">
              {ENGLISH_MONTHS.map((month, i) => {
                const count = annualEvents[i]?.length || 0;
                return (
                  <a
                    key={month}
                    href={`#month-${i}`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      count > 0
                        ? 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20'
                        : 'bg-surface text-text-muted border border-border'
                    }`}
                  >
                    {month.substring(0, 3)} {count > 0 && <span className="font-bold">({count})</span>}
                  </a>
                );
              })}
            </div>

            {/* Month-by-Month Timeline */}
            <div className="space-y-6">
              {ENGLISH_MONTHS.map((month, monthIndex) => {
                const events = annualEvents[monthIndex];
                const odiaInfo = convertToOdiaDate(new Date(2026, monthIndex, 15));
                
                return (
                  <div key={month} id={`month-${monthIndex}`} className="scroll-mt-24">
                    {/* Month Header */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-2xl bg-primary flex flex-col items-center justify-center text-white shadow-lg shrink-0">
                        <span className="text-xl font-bold leading-none">{month.substring(0, 3).toUpperCase()}</span>
                        <span className="text-[9px] font-semibold opacity-80">{currentYear}</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-text-primary">{month} {currentYear}</h3>
                        <p className="text-xs text-text-muted odia-text">
                          {ODIA_MONTHS[odiaInfo.month - 1]} • {ODIA_MONTHS_EN[odiaInfo.month - 1]}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface text-text-muted text-xs font-semibold border border-border">
                        <ListOrdered className="w-3.5 h-3.5" />
                        {events.length} event{events.length !== 1 ? 's' : ''}
                      </div>
                    </div>

                    {/* Events List */}
                    {events.length > 0 ? (
                      <div className="space-y-3 ml-8 border-l-2 border-primary/20 pl-6">
                        {events.map((event) => {
                          const communityGroup = event.community_group_id ? firestoreGroups.find((g: any) => g.id === event.community_group_id) : null;
                          const eventDate = event.event_date ? new Date(event.event_date + 'T12:00:00') : null;
                          const oDate = eventDate ? convertToOdiaDate(eventDate) : null;
                          const isHighlighted = highlightedEventId === event.id;
                          
                          return (
                            <div key={event.id} id={`annual-event-${event.id}`} className="relative group scroll-mt-28">
                              {/* Timeline dot */}
                              <div className={`absolute -left-[31px] top-4 w-4 h-4 rounded-full bg-white border-2 shadow-sm transition-all duration-300 ${
                                isHighlighted ? 'bg-primary border-primary ring-4 ring-primary/30 scale-125' : 'border-primary group-hover:bg-primary group-hover:border-primary'
                              }`} />
                              
                              <Card className={`p-4 transition-all duration-500 border-l-4 ${
                                isHighlighted
                                  ? 'border-l-primary ring-2 ring-primary/40 bg-amber-50/80 shadow-lg scale-[1.01]'
                                  : 'bg-white border-l-transparent group-hover:border-l-primary hover:shadow-md'
                              }`}>
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                  <div className="flex-1">
                                    <div className="flex items-start gap-3">
                                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-amber-50 flex items-center justify-center shrink-0 border border-amber-100">
                                        {(() => {
                                          const img = event.image_url || getEventImage(event.title, event.category || '');
                                          if (img) {
                                            return <img src={img} alt={event.title} className="w-full h-full object-cover" />;
                                          }
                                          const Icon = categoryIcons[event.category || 'festival'] || PartyPopper;
                                          return <Icon className="w-5 h-5 text-primary" />;
                                        })()}
                                      </div>
                                      <div className="flex-1">
                                        <div className="flex items-start justify-between">
                                          <h4 className="font-bold text-text-primary group-hover:text-primary transition-colors">{event.title}</h4>
                                          {isAdmin && (
                                            <button 
                                              onClick={(e) => { e.preventDefault(); setEditingEvent(event); setAdminDialogOpen(true); }}
                                              className="p-1 text-text-muted hover:bg-primary/10 hover:text-primary rounded transition-colors"
                                            >
                                              <Edit className="w-3.5 h-3.5" />
                                            </button>
                                          )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${categoryColors[event.category || 'festival']}`}>
                                            {event.category}
                                          </span>
                                          {eventDate && (
                                            <span className="text-xs text-text-muted flex items-center gap-1">
                                              <CalendarIcon className="w-3 h-3" />
                                              {eventDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                              {oDate && (
                                                <span className="odia-text text-primary font-semibold">
                                                  • {toOdiaDigits(oDate.day)} {ODIA_MONTHS[oDate.month - 1]}
                                                </span>
                                              )}
                                            </span>
                                          )}
                                          <span className="text-xs text-text-muted flex items-center gap-1">
                                            <MapPin className="w-3 h-3" />{event.venue}, {event.city}
                                          </span>
                                        </div>
                                        {event.description && (
                                          <p className="text-xs text-text-muted mt-2 line-clamp-1">{event.description}</p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  {/* Community Group Link */}
                                  <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end shrink-0">
                                    {communityGroup && (
                                      <Link
                                        href="/community/groups"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold hover:bg-primary hover:text-white transition-all"
                                      >
                                        {getPlatformIcon(communityGroup.platform)}
                                        <span className="max-w-[150px] truncate">{communityGroup.name}</span>
                                        <ArrowUpRight className="w-3 h-3" />
                                      </Link>
                                    )}
                                    {event.contact && (
                                      <a
                                        href={`tel:${event.contact}`}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface text-text-muted text-xs font-medium hover:text-primary border border-border transition-colors"
                                      >
                                        <Phone className="w-3 h-3" /> Contact
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </Card>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="ml-8 pl-6 border-l-2 border-border/30">
                        <p className="text-sm text-text-muted italic py-3">No events scheduled for {month}.</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Summary Stats */}
            <Card className="bg-primary/5 p-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary">{firestoreEvents.length}</p>
                  <p className="text-xs text-text-muted font-medium">Total Events</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">{communityGroupsInEvents.length}</p>
                  <p className="text-xs text-text-muted font-medium">Community Groups</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">{new Set(firestoreEvents.map(e => e.city).filter(Boolean)).size}</p>
                  <p className="text-xs text-text-muted font-medium">Cities</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">12</p>
                  <p className="text-xs text-text-muted font-medium">Months Covered</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* ═══════════════ DATE CONVERTER TAB ═══════════════ */}
        {activeTab === 'converter' && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <Card className="overflow-hidden p-0 bg-white">
              <div  />
              <div className="p-6 sm:p-8">
                <h3 className="text-xl font-bold text-text-primary flex items-center gap-2 mb-1">
                  <Globe className="w-5 h-5 text-primary shrink-0" /> English to Odia Date Converter
                </h3>
                <p className="text-sm text-text-muted mb-6">Convert any Gregorian (English) date to the Odia calendar (Odia Panjika).</p>

                <div className="space-y-6">
                  {/* Date Input */}
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">Select English Date</label>
                    <input
                      type="date"
                      value={converterDate}
                      onChange={(e) => setConverterDate(e.target.value)}
                      className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>

                  {/* Converter Result Card */}
                  {odiaDate && (() => {
                    const d = new Date(converterDate + 'T12:00:00');
                    const festivals = getFestivalsForDate(d);
                    return (
                      <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200/50">
                        <p className="text-[10px] font-semibold text-amber-700 uppercase tracking-wider mb-3">Odia Date Result</p>

                        {/* Odia Script */}
                        <div className="text-center mb-4">
                          <p className="text-3xl sm:text-4xl font-bold odia-text text-text-primary">
                            {toOdiaDigits(odiaDate.day)} {ODIA_MONTHS[odiaDate.month - 1]}
                          </p>
                          <p className="text-xl font-bold odia-text text-primary mt-1">
                            {toOdiaDigits(odiaDate.year)} ଓଡ଼ିଆ ସନ
                          </p>
                          <p className="text-sm odia-text text-text-muted mt-1">
                            {ODIA_DAYS[odiaDate.dayOfWeek]}
                          </p>
                        </div>

                        {/* Romanized details */}
                        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-amber-200/50">
                          <div className="text-center p-3 bg-white/60 rounded-xl">
                            <p className="text-[10px] text-text-muted uppercase tracking-wider">Day</p>
                            <p className="text-lg font-bold text-text-primary">{odiaDate.day}</p>
                          </div>
                          <div className="text-center p-3 bg-white/60 rounded-xl">
                            <p className="text-[10px] text-text-muted uppercase tracking-wider">Month</p>
                            <p className="text-lg font-bold text-text-primary">{ODIA_MONTHS_EN[odiaDate.month - 1]}</p>
                          </div>
                          <div className="text-center p-3 bg-white/60 rounded-xl">
                            <p className="text-[10px] text-text-muted uppercase tracking-wider">Year (BS)</p>
                            <p className="text-lg font-bold text-text-primary">{odiaDate.year}</p>
                          </div>
                          <div className="text-center p-3 bg-white/60 rounded-xl">
                            <p className="text-[10px] text-text-muted uppercase tracking-wider">Day Name</p>
                            <p className="text-lg font-bold text-text-primary">{ODIA_DAYS_EN[odiaDate.dayOfWeek]}</p>
                          </div>
                        </div>

                        {/* Overlapping Festivals */}
                        <div className="mt-4 pt-4 border-t border-amber-200/50">
                          <p className="text-xs font-semibold text-text-primary mb-2">Festivals on this Day</p>
                          {festivals.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {festivals.map(f => (
                                <span
                                  key={f.name}
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                  <span>{f.name}</span>
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-text-muted italic">No major festivals on this date.</p>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </Card>

            {/* Quick shortcuts */}
            <Card className="bg-white">
              <h4 className="text-sm font-semibold text-text-primary mb-3">Quick Dates</h4>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Today', date: new Date() },
                  { label: 'Pana Sankranti 2026', date: new Date('2026-04-14') },
                  { label: 'Rath Yatra 2026', date: new Date('2026-07-16') },
                  { label: 'Raja Parba 2026', date: new Date('2026-06-15') },
                  { label: 'Nuakhai 2026', date: new Date('2026-09-15') },
                ].map((q) => (
                  <button
                    key={q.label}
                    onClick={() => setConverterDate(q.date.toISOString().split('T')[0])}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-surface text-text-primary border border-border hover:border-primary hover:text-primary transition-all cursor-pointer"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>

      {adminDialogOpen && (
        <AdminEventDialog
          existingEvent={editingEvent}
          onClose={() => setAdminDialogOpen(false)}
          onSaved={() => {
            setAdminDialogOpen(false);
          }}
          onDeleted={() => {
            setAdminDialogOpen(false);
          }}
        />
      )}
    </div>
  );
}
