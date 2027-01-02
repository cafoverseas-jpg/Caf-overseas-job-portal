import type { Metadata } from 'next';
import './globals.css';

const siteUrl = 'https://caf-overseas-job-portal.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CAF OVERSEAS (কাফ ওভারসিজ) | Official Overseas Job Portal Bangladesh',
    template: '%s | CAF OVERSEAS',
  },
  description: 'CAF OVERSEAS (কাফ ওভারসিজ) বাংলাদেশের বিদেশে চাকরি ও কর্মসংস্থানের অফিসিয়াল জব পোর্টাল। CAF Overseas Bangladesh-এর চাকরির বিজ্ঞপ্তি দেখুন এবং অনলাইনে আবেদন করুন।',
  applicationName: 'CAF OVERSEAS',
  keywords: [
    'CAF OVERSEAS',
    'CAF Overseas Bangladesh',
    'CAF Overseas Job Portal',
    'CAF Overseas jobs',
    'কাফ ওভারসিজ',
    'কাফ ওভারসীজ',
    'কাফ ওভারসিজ জব পোর্টাল',
    'কাফ ওভারসিস',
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
    title: 'CAF OVERSEAS (কাফ ওভারসিজ) | Official Overseas Job Portal Bangladesh',
    description: 'কাফ ওভারসিজ (CAF OVERSEAS)-এর অফিসিয়াল জব পোর্টালে বিদেশে চাকরির বিজ্ঞপ্তি দেখুন এবং অনলাইনে আবেদন করুন।',
    images: [{ url: '/caf-overseas-logo.webp', alt: 'CAF OVERSEAS official logo' }],
  },
  twitter: {
    card: 'summary',
    title: 'CAF OVERSEAS (কাফ ওভারসিজ) | Official Overseas Job Portal Bangladesh',
    description: 'কাফ ওভারসিজ (CAF OVERSEAS)-এর জব পোর্টালে বিদেশে চাকরির বিজ্ঞপ্তি দেখুন এবং অনলাইনে আবেদন করুন।',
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
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'CAF OVERSEAS',
    alternateName: ['কাফ ওভারসিজ', 'CAF Overseas Bangladesh', 'M/S CAF OVERSEAS'],
    url: siteUrl,
    logo: `${siteUrl}/caf-overseas-logo.webp`,
    email: 'cafoverseas@gmail.com',
    telephone: ['+8801632314828', '+8801319399004'],
  };

  return (
    <html lang="bn">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c') }}
        />
        {children}
      </body>
    </html>
  );
}
