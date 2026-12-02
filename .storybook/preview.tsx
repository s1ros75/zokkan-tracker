import { ApolloProvider } from '@apollo/client/react';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/nextjs-vite';
import addonMsw from 'msw-storybook-addon';

import { makeApolloClient } from '../src/lib/apollo';
import { DatabaseProvider } from '../src/storage/DatabaseProvider';
import { handlers } from '../mocks/handlers';

import { resetStoryDatabase, storyDatabase } from './storyDatabase';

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
  // ストーリーの beforeEach で、ストーリーごとのデータベースに初期データを入れられる
  async beforeEach({ msw, id }) {
    msw.use(...handlers);
    await resetStoryDatabase(id);
  },
  decorators: [
    // ストーリーごとに新しいクライアントとデータベースを使い、キャッシュや本棚がストーリーをまたがないようにする
    (Story, { id }) => (
      <ApolloProvider client={makeApolloClient()}>
        <DatabaseProvider database={storyDatabase(id)}>
          <Story />
        </DatabaseProvider>
      </ApolloProvider>
    ),
  ],
});
