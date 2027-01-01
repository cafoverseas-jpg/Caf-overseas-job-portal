import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata={title:'CAF OVERSEAS | International Careers',description:'International job opportunities and applicant services from CAF OVERSEAS.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="bn"><body>{children}</body></html>}
