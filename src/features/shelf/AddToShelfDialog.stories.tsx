import { expect, fn, screen } from 'storybook/test';

import preview from '../../../.storybook/preview';

import { AddToShelfDialog } from './AddToShelfDialog';

const meta = preview.meta({
  title: 'Shelf/AddToShelfDialog',
  component: AddToShelfDialog,
  args: {
    seriesTitle: '葬送のフリーレン',
    latestVolume: 15,
    onClose: fn(),
    onSubmit: fn(),
  },
});

// <dialog> は showModal() でトップレイヤーに出るので、canvas ではなく画面全体（screen）から探す
const input = () => screen.getByLabelText('何巻まで持っていますか');

/** 開いたときは、最新巻（持っている人が多い）が入っている */
export const Default = meta.story({
  async play() {
    await expect(screen.getByRole('dialog', { name: '本棚に追加' })).toBeVisible();
    await expect(input()).toHaveValue(15);
  },
});

/** 入力した巻数で追加する */
export const Submit = meta.story({
  async play({ args, userEvent }) {
    await userEvent.clear(input());
    await userEvent.type(input(), '12');
    await userEvent.click(screen.getByRole('button', { name: '追加する' }));
    await expect(args.onSubmit).toHaveBeenCalledWith({ ownedUpTo: 12 }, expect.anything());
  },
});

/** 最新巻を超えるとエラーで、追加しない */
export const OverLatest = meta.story({
  async play({ args, userEvent }) {
    await userEvent.clear(input());
    await userEvent.type(input(), '20');
    await userEvent.click(screen.getByRole('button', { name: '追加する' }));
    await expect(await screen.findByRole('alert')).toHaveTextContent('最新巻（15巻）以下で入力してください');
    await expect(input()).toHaveAttribute('aria-invalid', 'true');
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
});

/** 空のまま追加しようとするとエラー */
export const Empty = meta.story({
  async play({ args, userEvent }) {
    await userEvent.clear(input());
    await userEvent.click(screen.getByRole('button', { name: '追加する' }));
    await expect(await screen.findByRole('alert')).toHaveTextContent('巻数を数字で入力してください');
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
});

/** キャンセルで閉じる */
export const Cancel = meta.story({
  async play({ args, userEvent }) {
    await userEvent.click(screen.getByRole('button', { name: 'キャンセル' }));
    await expect(args.onClose).toHaveBeenCalled();
  },
});

/** 最新巻が分からないシリーズは、0 から始まる */
export const UnknownLatest = meta.story({
  args: { latestVolume: null },
  async play() {
    await expect(input()).toHaveValue(0);
  },
});
