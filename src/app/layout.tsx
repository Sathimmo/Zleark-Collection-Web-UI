import type { Metadata } from 'next';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { Providers } from '@/components/layout/providers';
import './globals.css';

const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument' });
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], axes: ['opsz'], variable: '--font-bricolage' });

export const metadata: Metadata = { title: { default: "Z'Leerk", template: "%s | Z'Leerk" }, description: "Z'Leerk menswear and shoes in Phnom Penh" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrument.variable} ${bricolage.variable}`}>
      <body><NextIntlClientProvider><Providers>{children}</Providers></NextIntlClientProvider></body>
    </html>
  );
}
