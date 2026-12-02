import { ApolloProvider } from '@apollo/client/react';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/nextjs-vite';
import addonMsw from 'msw-storybook-addon';

import { makeApolloClient } from '../src/lib/apollo';
import { handlers } from '../mocks/handlers';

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
    // next/navigation（useRouter・useSearchParams）を App Router として動かす
    nextjs: { appDirectory: true },
  },
  // 既定の GraphQL のモック。ストーリーごとの beforeEach で msw.use() すると、そちらが優先される
  beforeEach({ msw }) {
    msw.use(...handlers);
  },
  decorators: [
    // ストーリーごとに新しいクライアントを作り、キャッシュがストーリーをまたがないようにする
    (Story) => (
      <ApolloProvider client={makeApolloClient()}>
        <Story />
      </ApolloProvider>
    ),
  ],
});
