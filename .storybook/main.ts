import { defineMain } from '@storybook/nextjs-vite/node';

export default defineMain({
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  core: { disableTelemetry: true },
  addons: ['@storybook/addon-vitest', '@storybook/addon-a11y', '@storybook/addon-docs', 'msw-storybook-addon'],
  framework: '@storybook/nextjs-vite',
  // public/ に MSW の Service Worker（mockServiceWorker.js）がある
  staticDirs: ['../public'],
  // Next.js 本体は Turbopack 用ローダーで Tailwind を読むので、Storybook（Vite）には別途プラグインを足す
  async viteFinal(config) {
    const { default: tailwindcss } = await import('@tailwindcss/vite');
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    // テストの途中で Vite がライブラリを見つけて最適化し直すと、ページが再読み込みされてテストが失敗する。
    // キャッシュのない CI でも起きないように、使うライブラリを最初からまとめて最適化しておく
    config.optimizeDeps = {
      ...config.optimizeDeps,
      include: [
        ...(config.optimizeDeps?.include ?? []),
        '@apollo/client',
        '@apollo/client/react',
        '@hookform/resolvers/zod',
        'dexie',
        'dexie-react-hooks',
        'react-hook-form',
        'zod',
      ],
    };
    return config;
  },
});
