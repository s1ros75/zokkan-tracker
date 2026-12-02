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
    return config;
  },
});
