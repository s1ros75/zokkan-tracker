import type { MetadataRoute } from 'next';

/**
 * Web App Manifest。ホーム画面に追加したときの名前・アイコン・開き方を決める。
 * iPhone の Safari は、ホーム画面に追加した Web アプリのデータを7日ルールで消さないので、本棚を守る手段にもなる。
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '続刊トラッカー',
    short_name: '続刊トラッカー',
    description: '集めている漫画の次の巻の発売日を追いかけて、買い忘れと二重買いを防ぐ',
    lang: 'ja',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
