'use client';

import Link from 'next/link';

import { todayInJapan } from '@/lib/releaseDate';

import { ShelfItemCard } from './ShelfItemCard';
import { summarizeShelfItem } from './summarizeShelfItem';
import { useShelfItems } from './useShelfItems';

/**
 * S03 本棚の一覧。
 * タイトル・著者・持っている巻はブラウザのデータベースから出すので、最新巻の情報が取れなくても一覧は出る。
 */
export function ShelfList({ today: todayProp }: { today?: string }) {
  const { items, volumesById, loadingLatest, latestError } = useShelfItems();

  if (items === undefined) {
    return (
      <p role="status" className="text-gray-700">
        本棚を読み込んでいます…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-white p-6 text-center">
        <p className="text-gray-800">本棚はまだ空です。</p>
        <p className="mt-2">
          <Link href="/search" className="font-semibold text-blue-800 underline underline-offset-2">
            漫画を検索して本棚に追加する
          </Link>
        </p>
      </div>
    );
  }

  // 今日の日付は、本棚を読み込んだあと（ブラウザの中）でだけ求める。
  // Next.js は画面を前もって生成するときに new Date() を使うことを禁止しているため（生成時の日付で固まってしまう）
  const today = todayProp ?? todayInJapan();

  return (
    <section aria-labelledby="shelf-heading">
      <h2 id="shelf-heading" className="text-lg font-bold text-gray-900">
        登録しているシリーズ（{items.length}件）
      </h2>
      {latestError && (
        <p role="alert" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          最新巻の情報を取得できませんでした。持っている巻だけを表示しています。
        </p>
      )}
      <ul className="mt-3 flex flex-col gap-3">
        {items.map(({ entry, ownedNumbers }) => (
          <li key={entry.seriesId}>
            <ShelfItemCard
              title={entry.title}
              author={entry.author}
              href={`/series/${encodeURIComponent(entry.seriesId)}`}
              summary={summarizeShelfItem(ownedNumbers, volumesById.get(entry.seriesId), today)}
              loadingLatest={loadingLatest}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
