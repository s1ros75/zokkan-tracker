import { expect } from 'storybook/test';

import preview from '../../../.storybook/preview';

import { SearchLoading } from './SearchLoading';

const meta = preview.meta({
  title: 'Search/SearchLoading',
  component: SearchLoading,
  args: { query: 'SPY×FAMILY' },
});

/** 検索を始めた直後 */
export const JustStarted = meta.story({
  async play({ canvas }) {
    await expect(canvas.getByRole('status')).toHaveTextContent('「SPY×FAMILY」を検索しています…');
    await expect(canvas.getByText('巻数の多い作品は、初回の検索に時間がかかることがあります。')).toBeVisible();
  },
});

/** 3秒たつと経過時間を出す */
export const ShowsElapsed = meta.story({
  async play({ canvas }) {
    await expect(await canvas.findByText('（3秒）', {}, { timeout: 5000 })).toBeVisible();
  },
});
