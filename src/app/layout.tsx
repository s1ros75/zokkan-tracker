import type { Metadata, Viewport } from 'next';
import { Noto_Sans_JP } from 'next/font/google';

import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';

import { Providers } from './providers';
import './globals.css';

// 端末によらず同じ見た目になるよう、日本語のフォントを読み込む（日本語の文字は使う分だけ分けて読み込まれる）
const notoSansJp = Noto_Sans_JP({
  weight: ['400', '500', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-noto-sans-jp',
});

export const metadata: Metadata = {
  title: '続刊トラッカー',
  description: '集めている漫画の次の巻の発売日を追いかけて、買い忘れと二重買いを防ぐ',
  // iPhone でホーム画面に追加したときの名前と、アドレスバーなしで開く設定
  appleWebApp: { capable: true, title: '続刊トラッカー', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ja" className={`h-full antialiased ${notoSansJp.variable}`}>
      <body className="flex min-h-full flex-col bg-white font-sans">
        <Providers>
          <SiteHeader />
          {children}
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
