import type { Metadata } from 'next';

import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';

import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: '続刊トラッカー',
  description: '集めている漫画の次の巻の発売日を追いかけて、買い忘れと二重買いを防ぐ',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-gray-50">
        <Providers>
          <SiteHeader />
          {children}
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
