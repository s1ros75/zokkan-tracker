import { expect, spyOn, waitFor } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { storyDatabase } from '../../../.storybook/storyDatabase';

import { BackupPanel } from './BackupPanel';

const meta = preview.meta({
  title: 'Backup/BackupPanel',
  component: BackupPanel,
});

const frieren = {
  seriesId: 'frieren',
  title: '葬送のフリーレン',
  author: '山田鐘人',
  addedAt: '2026-12-01T00:00:00.000Z',
};

function backupFile(content: unknown, name = 'zokkan-tracker-backup-2026-12-03.json') {
  return new File([typeof content === 'string' ? content : JSON.stringify(content)], name, {
    type: 'application/json',
  });
}

/** 本棚が空なら、書き出しのボタンは押せない（読み込みはできる） */
export const EmptyShelf = meta.story({
  async play({ canvas }) {
    await expect(await canvas.findByText('本棚が空のときは、書き出すものがありません。')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'ファイルに書き出す' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'ファイルから読み込む' })).toBeEnabled();
  },
});

/** 書き出すと、本棚のシリーズ数を伝える */
export const Export = meta.story({
  async beforeEach({ id }) {
    await storyDatabase(id).shelf.put(frieren);
    await storyDatabase(id).ownership.put({ seriesId: 'frieren', ownedNumbers: [1, 2, 3] });
    // ストーリーのテストでは実際にはダウンロードさせない
    const click = spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    return () => click.mockRestore();
  },
  async play({ canvas, userEvent }) {
    const button = canvas.getByRole('button', { name: 'ファイルに書き出す' });
    await waitFor(() => expect(button).toBeEnabled());
    await userEvent.click(button);
    await expect(await canvas.findByText('1シリーズをファイルに書き出しました。')).toBeVisible();
  },
});

/** 読み込むと、確認のあとで本棚に入り、追加と上書きの数を伝える */
export const Import = meta.story({
  async beforeEach() {
    const confirm = spyOn(window, 'confirm').mockReturnValue(true);
    return () => confirm.mockRestore();
  },
  async play({ canvas, userEvent, id }) {
    const backup = {
      app: 'zokkan-tracker',
      version: 1,
      exportedAt: '2026-12-03T00:00:00.000Z',
      series: [{ ...frieren, ownedNumbers: [1, 2] }],
    };
    await userEvent.upload(canvas.getByLabelText('バックアップのファイル'), backupFile(backup));

    await expect(await canvas.findByText('読み込みました（新しく追加: 1シリーズ、上書き: 0シリーズ）。')).toBeVisible();
    await expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining('バックアップの1シリーズを本棚に読み込みます。'),
    );
    await expect(await storyDatabase(id).ownership.get('frieren')).toEqual({
      seriesId: 'frieren',
      ownedNumbers: [1, 2],
    });
  },
});

/** 確認でキャンセルしたら、何も読み込まない */
export const ImportCanceled = meta.story({
  async beforeEach() {
    const confirm = spyOn(window, 'confirm').mockReturnValue(false);
    return () => confirm.mockRestore();
  },
  async play({ canvas, userEvent, id }) {
    const backup = {
      app: 'zokkan-tracker',
      version: 1,
      exportedAt: '2026-12-03T00:00:00.000Z',
      series: [{ ...frieren, ownedNumbers: [] }],
    };
    await userEvent.upload(canvas.getByLabelText('バックアップのファイル'), backupFile(backup));

    await waitFor(() => expect(window.confirm).toHaveBeenCalled());
    await expect(await storyDatabase(id).shelf.count()).toBe(0);
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
  },
});

/** 別のファイルを選んだら、理由を出して読み込まない */
export const InvalidFile = meta.story({
  async play({ canvas, userEvent }) {
    await userEvent.upload(
      canvas.getByLabelText('バックアップのファイル'),
      backupFile('{"hello": "world"}', 'memo.json'),
    );

    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      '続刊トラッカーのバックアップのファイルではありません。',
    );
  },
});
