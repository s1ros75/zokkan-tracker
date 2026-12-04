import { expect } from 'storybook/test';

import preview from '../../../.storybook/preview';

import { InstallHint } from './InstallHint';

const iphoneSafari = {
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1',
  maxTouchPoints: 5,
  standalone: false,
};

const meta = preview.meta({
  title: 'Install/InstallHint',
  component: InstallHint,
  async beforeEach() {
    // 閉じた記録がストーリー同士で残らないようにする
    localStorage.removeItem('zokkan-tracker:install-hint-dismissed');
  },
});

/** iPhone の Safari では、ホーム画面に追加する手順と、本棚の移し方を出す */
export const IPhoneSafari = meta.story({
  args: { browser: iphoneSafari },
  async play({ canvas }) {
    await expect(
      canvas.getByRole('heading', { name: 'ホーム画面に追加すると、本棚が消えにくくなります' }),
    ).toBeVisible();
    await expect(canvas.getByText('「ホーム画面に追加」を選ぶ')).toBeVisible();
    await expect(canvas.getByRole('link', { name: '本棚の画面' })).toHaveAttribute('href', '/shelf#backup');
  },
});

/** 閉じると消え、次に開いたときも出ない */
export const Dismiss = meta.story({
  args: { browser: iphoneSafari },
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole('button', { name: 'ホーム画面への追加の案内を閉じる' }));
    await expect(canvas.queryByRole('heading')).not.toBeInTheDocument();
    await expect(localStorage.getItem('zokkan-tracker:install-hint-dismissed')).toBe('1');
  },
});

/** ホーム画面のアプリとして開いているときは出さない */
export const Standalone = meta.story({
  args: { browser: { ...iphoneSafari, standalone: true } },
  async play({ canvasElement }) {
    await expect(canvasElement).toBeEmptyDOMElement();
  },
});
