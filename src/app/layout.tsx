import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CAF OVERSEAS | বিদেশে কর্মসংস্থান ও চাকরির বিজ্ঞপ্তি',
  description: 'CAF OVERSEAS-এর অনলাইন জব পোর্টালে বিদেশে চাকরির বিজ্ঞপ্তি দেখুন, আবেদন করুন এবং আবেদনের অগ্রগতি অনুসরণ করুন।',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="bn"><body>{children}</body></html>;
}
