'use client';

import { Share, SquarePlus, X } from 'lucide-react';
import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';

import { IconBadge } from '@/components/ui/IconBadge';

import { type BrowserInfo, shouldShowInstallHint } from './browserInfo';

/** 案内を閉じたことを覚えておくキー（ブラウザの localStorage） */
const DISMISSED_KEY = 'zokkan-tracker:install-hint-dismissed';

function readBrowserInfo(): BrowserInfo {
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return { userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints, standalone };
}

function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

const noopSubscribe = () => () => {};

/**
 * iPhone・iPad の Safari で開いている人に、ホーム画面に追加するよう案内する。
 * Safari はしばらく開かないサイトのデータを消すことがあるが、ホーム画面に追加したアプリは対象外なので、本棚が消えにくくなる。
 * サーバーで画面を作るときはブラウザの情報がないので出さず、ブラウザで判断してから出す。
 *
 * @param browser Storybook などで、ブラウザの情報を差し替えるとき
 */
export function InstallHint({ browser }: { browser?: BrowserInfo }) {
  const shouldShow = useSyncExternalStore(
    noopSubscribe,
    () => shouldShowInstallHint(browser ?? readBrowserInfo()) && !readDismissed(),
    () => false,
  );
  const [dismissed, setDismissed] = useState(false);

  if (!shouldShow || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, '1');
    } catch {
      // 保存できなくても、この画面では閉じる
    }
  };

  return (
    <section
      aria-labelledby="install-hint-heading"
      className="relative rounded-2xl border border-blue-300 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-3 pr-8">
        <IconBadge Icon={SquarePlus} tone="blue" />
        <div>
          <h2 id="install-hint-heading" className="font-bold text-gray-900">
            ホーム画面に追加すると、本棚が消えにくくなります
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-gray-700">
            Safari
            は、しばらく開かないサイトのデータを消すことがあります。ホーム画面に追加したアイコンから開けば、その心配がありません。
          </p>
        </div>
      </div>
      <ol className="mt-4 flex list-decimal flex-col gap-1 pl-6 text-sm text-gray-800">
        <li>
          画面の共有ボタン
          <Share aria-hidden className="mx-1 inline size-4 align-text-bottom" />
          を押す
        </li>
        <li>「ホーム画面に追加」を選ぶ</li>
        <li>追加したアイコンから開く</li>
      </ol>
      <p className="mt-3 text-sm leading-relaxed text-gray-700">
        Safari とホーム画面のアイコンでは、本棚が別々に保存されます。すでに本棚がある場合は、先に
        <Link href="/shelf#backup" className="mx-1 text-blue-800 underline underline-offset-2">
          本棚の画面
        </Link>
        で「ファイルに書き出す」をして、ホーム画面のアイコンから開いたあとに読み込んでください。
      </p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="ホーム画面への追加の案内を閉じる"
        className="absolute top-3 right-3 rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-blue-700"
      >
        <X aria-hidden className="size-5" />
      </button>
    </section>
  );
}
