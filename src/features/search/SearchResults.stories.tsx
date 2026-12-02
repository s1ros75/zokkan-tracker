import { delay, HttpResponse } from 'msw';
import { expect } from 'storybook/test';

import { bff } from '../../../mocks/bff';
import preview from '../../../.storybook/preview';

import { SearchResults } from './SearchResults';

const meta = preview.meta({
  title: 'Search/SearchResults',
  component: SearchResults,
  args: { today: '2026-12-02', query: '薬屋' },
});

/** 検索結果あり（既定のモック: タイトルに検索語を含むシリーズを返す） */
export const WithResults = meta.story({
  args: { query: 'の' },
  async play({ canvas }) {
    await expect(await canvas.findByRole('heading', { name: '検索結果（2件）' })).toBeVisible();
  },
});

/** 検索語が空 */
export const NoQuery = meta.story({
  args: { query: '' },
  async play({ canvas }) {
    await expect(canvas.getByText('タイトルを入力して検索してください。')).toBeVisible();
  },
});

/** 読み込み中（応答が返ってこない） */
export const Loading = meta.story({
  beforeEach({ msw }) {
    msw.use(bff.query('SearchSeries', () => delay('infinite')));
  },
  async play({ canvas }) {
    await expect(await canvas.findByRole('status')).toHaveTextContent('「薬屋」を検索しています…');
  },
});

/** 0件 */
export const Empty = meta.story({
  args: { query: '存在しないタイトル' },
  async play({ canvas }) {
    await expect(await canvas.findByText('「存在しないタイトル」に一致する漫画が見つかりませんでした。')).toBeVisible();
  },
});

/** エラー（NDLサーチが落ちているなど） */
export const Error = meta.story({
  beforeEach({ msw }) {
    msw.use(
      bff.query('SearchSeries', () =>
        HttpResponse.json({ errors: [{ message: 'Unexpected error.' }], data: null }),
      ),
    );
  },
  async play({ canvas }) {
    await expect(await canvas.findByRole('alert')).toHaveTextContent('検索できませんでした');
    await expect(canvas.getByRole('button', { name: 'もう一度検索する' })).toBeVisible();
  },
});
