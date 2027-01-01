import type { Metadata } from 'next';
import './globals.css';

const siteUrl = 'https://caf-overseas-job-portal.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CAF OVERSEAS | Official Overseas Job Portal Bangladesh',
    template: '%s | CAF OVERSEAS',
  },
  description: 'CAF OVERSEAS-এর অফিসিয়াল জব পোর্টাল। বিদেশে চাকরির বিজ্ঞপ্তি দেখুন, যোগ্যতা ও বেতনের তথ্য জানুন, অনলাইনে আবেদন করুন এবং আবেদনের অগ্রগতি অনুসরণ করুন।',
  applicationName: 'CAF OVERSEAS',
  keywords: [
    'CAF OVERSEAS',
    'CAF Overseas Bangladesh',
    'CAF Overseas Job Portal',
    'CAF Overseas jobs',
    'বিদেশে চাকরি',
    'বাংলাদেশ বিদেশে কর্মসংস্থান',
    'overseas job circular Bangladesh',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    url: siteUrl,
    siteName: 'CAF OVERSEAS',
    title: 'CAF OVERSEAS | Official Overseas Job Portal Bangladesh',
    description: 'CAF OVERSEAS-এর অফিসিয়াল জব পোর্টালে বিদেশে চাকরির বিজ্ঞপ্তি দেখুন এবং অনলাইনে আবেদন করুন।',
    images: [{ url: '/caf-overseas-logo.webp', alt: 'CAF OVERSEAS official logo' }],
  },
  twitter: {
    card: 'summary',
    title: 'CAF OVERSEAS | Official Overseas Job Portal Bangladesh',
    description: 'বিদেশে চাকরির বিজ্ঞপ্তি দেখুন এবং CAF OVERSEAS জব পোর্টালে অনলাইনে আবেদন করুন।',
    images: ['/caf-overseas-logo.webp'],
  },
  icons: {
    icon: '/caf-overseas-logo.webp',
    shortcut: '/caf-overseas-logo.webp',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="bn"><body>{children}</body></html>;
}
