'use client';

import { Library, Search } from 'lucide-react';
import Link from 'next/link';

import { SectionHeading } from '@/components/layout/SectionHeading';
import { buttonClasses } from '@/components/ui/Button';
import { IconBadge } from '@/components/ui/IconBadge';
import { Notice } from '@/components/ui/Notice';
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
      <p role="status" className="text-center text-gray-700">
        本棚を読み込んでいます…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-gray-100 px-5 py-10 text-center">
        <IconBadge Icon={Library} tone="violet" size="lg" />
        <div>
          <p className="font-bold text-gray-900">本棚はまだ空です。</p>
          <p className="mt-1 text-sm text-gray-700">漫画を検索して、持っている巻を登録しましょう。</p>
        </div>
        <Link href="/search" className={buttonClasses('primary', 'px-5 py-3 text-base')}>
          <Search aria-hidden className="size-5" />
          漫画を検索して本棚に追加する
        </Link>
      </div>
    );
  }

  // 今日の日付は、本棚を読み込んだあと（ブラウザの中）でだけ求める。
  // Next.js は画面を前もって生成するときに new Date() を使うことを禁止しているため（生成時の日付で固まってしまう）
  const today = todayProp ?? todayInJapan();

  return (
    <section aria-labelledby="shelf-heading">
      <SectionHeading
        id="shelf-heading"
        title={`登録しているシリーズ（${items.length}件）`}
        Icon={Library}
        tone="violet"
        description="タイトルを選ぶと、巻ごとに持っているかを付け外しできます。"
      />
      {latestError && (
        <Notice tone="warning" role="alert" className="mt-4 text-sm">
          最新巻の情報を取得できませんでした。持っている巻だけを表示しています。
        </Notice>
      )}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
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
