import { expect, screen, waitFor } from 'storybook/test';

import { frieren } from '../../../mocks/data/series';
import preview from '../../../.storybook/preview';
import { storyDatabase } from '../../../.storybook/storyDatabase';
import { makeFragmentData } from '@/gql';

import { SERIES_CARD_FRAGMENT } from '../../components/series/seriesCardFragment';

import { AddToShelfButton } from './AddToShelfButton';

const meta = preview.meta({
  title: 'Shelf/AddToShelfButton',
  component: AddToShelfButton,
  args: { series: makeFragmentData(frieren, SERIES_CARD_FRAGMENT) },
});

/** 本棚にないシリーズを追加すると、「本棚にあります」に変わり、ブラウザのデータベースに保存される */
export const AddToShelf = meta.story({
  async play({ canvas, userEvent, id }) {
    await userEvent.click(await canvas.findByRole('button', { name: '本棚に追加' }));
    const input = screen.getByLabelText('何巻まで持っていますか');
    await userEvent.clear(input);
    await userEvent.type(input, '3');
    await userEvent.click(screen.getByRole('button', { name: '追加する' }));

    await expect(await canvas.findByText('本棚にあります')).toBeVisible();
    await expect(canvas.getByRole('status')).toHaveTextContent('「葬送のフリーレン」を本棚に追加しました');
    await waitFor(async () =>
      expect(await storyDatabase(id).ownership.get('frieren')).toEqual({ seriesId: 'frieren', ownedNumbers: [1, 2, 3] }),
    );
  },
});

/** すでに本棚にあるシリーズ */
export const AlreadyOnShelf = meta.story({
  async beforeEach({ id }) {
    await storyDatabase(id).shelf.put({
      seriesId: 'frieren',
      title: '葬送のフリーレン',
      author: '山田鐘人',
      addedAt: '2026-12-01T00:00:00.000Z',
    });
  },
  async play({ canvas }) {
    await expect(await canvas.findByText('本棚にあります')).toBeVisible();
    await expect(canvas.queryByRole('button', { name: '本棚に追加' })).toBeNull();
  },
});
