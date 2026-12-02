'use client';

import Link from 'next/link';

import { formatReleaseDate } from '@/domain/releaseDate';
import { useShelfItems } from '@/features/shelf/useShelfItems';
import { todayInJapan } from '@/lib/releaseDate';

import { UPCOMING_GROUPS, type UpcomingItem, groupUpcoming } from './groupUpcoming';

function UpcomingRow({ item }: { item: UpcomingItem }) {
  return (
    <article className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-lg border border-gray-200 bg-white px-4 py-3">
      <h3 className="min-w-0 font-bold break-words">
        <Link
          href={`/series/${encodeURIComponent(item.seriesId)}`}
          className="text-gray-900 underline-offset-2 hover:underline"
        >
          {item.title}
        </Link>
      </h3>
      <p className="shrink-0 text-sm text-gray-800">
        {item.volumeNumber}巻{item.isSpecialEdition ? '（特装版）' : ''}・{formatReleaseDate(item.releaseDate)}
      </p>
    </article>
  );
}

/**
 * S01 ホーム。本棚の各シリーズの次の巻を、発売済み・未購入／30日以内／それ以降／未定に分けて並べる。
 * 区分が空なら見出しごと出さない（近刊データは3週間ほど先までしか出ないので、「それ以降」はほぼ空になるため）。
 */
export function HomeUpcoming({ today: todayProp }: { today?: string }) {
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
        <p className="text-gray-800">本棚に登録したシリーズの、次の巻の発売日がここに並びます。</p>
        <p className="mt-2">
          <Link href="/search" className="font-semibold text-blue-800 underline underline-offset-2">
            漫画を検索して本棚に追加する
          </Link>
        </p>
      </div>
    );
  }

  if (loadingLatest) {
    return (
      <p role="status" className="text-gray-700">
        次の巻の発売日を確認しています…
      </p>
    );
  }

  if (latestError) {
    return (
      <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
        次の巻の情報を取得できませんでした。時間をおいてもう一度開いてください。
      </p>
    );
  }

  // 今日の日付は、データを読み込んだあと（ブラウザの中）でだけ求める（画面を前もって生成するときに new Date() は使えないため）
  const today = todayProp ?? todayInJapan();
  const groups = groupUpcoming(
    items.map(({ entry, ownedNumbers }) => ({
      seriesId: entry.seriesId,
      title: entry.title,
      ownedNumbers,
      volumes: volumesById.get(entry.seriesId),
    })),
    today,
  );
  const visibleGroups = UPCOMING_GROUPS.filter(({ status }) => groups[status].length > 0);

  if (visibleGroups.length === 0) {
    return (
      <p className="rounded-lg border border-gray-200 bg-white p-4 text-gray-800">
        本棚のシリーズは、分かっている最新巻まですべて持っています。新刊の情報が出たらここに並びます。
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {visibleGroups.map(({ status, heading }) => (
        <section key={status} aria-labelledby={`upcoming-${status}`}>
          <h2 id={`upcoming-${status}`} className="text-lg font-bold text-gray-900">
            {heading}（{groups[status].length}件）
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {groups[status].map((item) => (
              <li key={item.seriesId}>
                <UpcomingRow item={item} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
