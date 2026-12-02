import { definePreview } from '@storybook/nextjs-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonMsw from 'msw-storybook-addon';

import '../src/app/globals.css';

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonMsw()],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // アクセシビリティ違反をテスト失敗として扱う
    a11y: { test: 'error' },
  },
});
