import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect } from 'storybook/test';

import preview from '../../../.storybook/preview';

import { SearchForm } from './SearchForm';

const meta = preview.meta({
  title: 'Search/SearchForm',
  component: SearchForm,
});

/** 入力して送信すると、前後の空白を取った検索語を URL に入れて移動する */
export const Submit = meta.story({
  async play({ canvas, userEvent }) {
    await userEvent.type(canvas.getByLabelText('漫画のタイトル'), '  葬送のフリーレン ');
    await userEvent.click(canvas.getByRole('button', { name: '検索' }));
    await expect(getRouter().push).toHaveBeenCalledWith(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  },
});

/** 空のまま送信しても移動しない */
export const EmptySubmit = meta.story({
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole('button', { name: '検索' }));
    await expect(getRouter().push).not.toHaveBeenCalled();
  },
});

/** URL の検索語が入った状態 */
export const WithInitialQuery = meta.story({
  args: { initialQuery: 'ONE PIECE' },
  async play({ canvas }) {
    await expect(canvas.getByLabelText('漫画のタイトル')).toHaveValue('ONE PIECE');
  },
});
