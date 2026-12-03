'use client';

import {
  BookOpenCheck,
  CalendarClock,
  CalendarDays,
  CircleHelp,
  Library,
  type LucideIcon,
  Search,
  ShieldCheck,
  ShoppingBag,
  UserRoundX,
} from 'lucide-react';
import Link from 'next/link';
import { FeatureStrip, type Feature } from '@/components/layout/FeatureStrip';
import { PageHero } from '@/components/layout/PageHero';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { buttonClasses } from '@/components/ui/Button';
import type { IconTone } from '@/components/ui/IconBadge';
import { Notice } from '@/components/ui/Notice';
import { Pill, type PillTone } from '@/components/ui/Pill';
import type { NextVolumeStatus } from '@/domain/shelf';
import { useShelfItems } from '@/features/shelf/useShelfItems';
import { todayInJapan } from '@/lib/releaseDate';

import { describeTiming } from './describeTiming';
import { UPCOMING_GROUPS, type UpcomingGroups, type UpcomingItem, groupUpcoming } from './groupUpcoming';

/** 区分ごとの見た目。色で急ぎ具合が分かるようにする（文字の色はコントラストの足りる濃さにする） */
const GROUP_STYLE: Record<
  NextVolumeStatus,
  { Icon: LucideIcon; iconTone: IconTone; pillTone: PillTone; description: string }
> = {
  RELEASED_NOT_OWNED: {
    Icon: ShoppingBag,
    iconTone: 'amber',
    pillTone: 'warning',
    description: 'もう発売されていて、まだ持っていない巻です。',
  },
  WITHIN_30_DAYS: {
    Icon: CalendarClock,
    iconTone: 'blue',
    pillTone: 'info',
    description: '30日以内に発売される巻です。',
  },
  LATER: {
    Icon: CalendarDays,
    iconTone: 'violet',
    pillTone: 'accent',
    description: 'それより先に発売される巻です。',
  },
  UNKNOWN: {
    Icon: CircleHelp,
    iconTone: 'gray',
    pillTone: 'neutral',
    description: '次の巻の発売日が、まだ分からないシリーズです。',
  },
};

/** 「今すぐ買える巻が1冊あります。30日以内に2冊が発売されます。」のような要約 */
function summarize(groups: UpcomingGroups): string {
  const released = groups.RELEASED_NOT_OWNED.length;
  const soon = groups.WITHIN_30_DAYS.length;
  const parts = [
    released > 0 ? `今すぐ買える巻が${released}冊あります。` : '',
    soon > 0 ? `30日以内に${soon}冊が発売されます。` : '',
  ].filter(Boolean);
  return parts.length > 0 ? parts.join('') : '近いうちに買う巻はありません。';
}

const FEATURES: Feature[] = [
  {
    Icon: ShieldCheck,
    tone: 'text-emerald-600',
    title: 'ブラウザに保存',
    text: '本棚はお使いのブラウザの中だけに保存します。',
  },
  { Icon: UserRoundX, tone: 'text-blue-600', title: '登録不要', text: 'アカウントを作らずに、開いてすぐ使えます。' },
  {
    Icon: Library,
    tone: 'text-amber-600',
    title: '国立国会図書館のデータ',
    text: '発売日は国立国会図書館サーチの書誌データで調べます。',
  },
];

/** 本棚が空のとき（初めて開いたとき）の案内 */
function Welcome() {
  return (
    <div className="flex flex-col gap-10">
      <PageHero title="発売予定">
        <p>
          集めている漫画を本棚に登録すると、
          <br className="hidden sm:inline" />
          次の巻の発売日がここに並びます。買い忘れと二重買いを防ぎます。
        </p>
        <p className="mt-6">
          <Link href="/search" className={buttonClasses('primary', 'px-5 py-3 text-base')}>
            <Search aria-hidden className="size-5" />
            漫画を検索して本棚に追加する
          </Link>
        </p>
        <p className="mt-4 text-sm">
          <Link href="/shelf#backup" className="text-blue-800 underline underline-offset-2">
            書き出したバックアップから本棚を戻す
          </Link>
        </p>
      </PageHero>
      <FeatureStrip features={FEATURES} />
    </div>
  );
}

function UpcomingCard({ item, status, today }: { item: UpcomingItem; status: NextVolumeStatus; today: string }) {
  const timing = describeTiming(item.releaseDate, today);
  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-gray-300 bg-white p-4 transition-shadow hover:shadow-md">
      <h3 className="font-bold break-words text-gray-900">
        <Link
          href={`/series/${encodeURIComponent(item.seriesId)}`}
          className="underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          {item.title}
        </Link>
      </h3>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-2">
        <p className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-gray-900">{item.volumeNumber}巻</span>
          {item.isSpecialEdition && <span className="text-sm text-gray-700">（特装版）</span>}
        </p>
        <p className="flex items-center gap-2 text-sm text-gray-800">
          <span>{timing.date}</span>
          {timing.relative && <Pill tone={GROUP_STYLE[status].pillTone}>{timing.relative}</Pill>}
        </p>
      </div>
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
      <PageHero title="発売予定">
        <p role="status">本棚を読み込んでいます…</p>
      </PageHero>
    );
  }

  if (items.length === 0) return <Welcome />;

  if (loadingLatest) {
    return (
      <PageHero title="発売予定">
        <p role="status">次の巻の発売日を確認しています…</p>
      </PageHero>
    );
  }

  if (latestError) {
    return (
      <div className="flex flex-col gap-6">
        <PageHero title="発売予定">
          <p>本棚のシリーズの、次の巻の発売日です。</p>
        </PageHero>
        <Notice tone="warning" role="alert">
          次の巻の情報を取得できませんでした。時間をおいてもう一度開いてください。
        </Notice>
      </div>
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
      <div className="flex flex-col gap-8">
        <PageHero title="発売予定">
          <p>近いうちに買う巻はありません。</p>
        </PageHero>
        <Notice tone="info" Icon={BookOpenCheck}>
          本棚のシリーズは、分かっている最新巻まですべて持っています。新刊の情報が出たらここに並びます。
        </Notice>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <PageHero title="発売予定">
        <p>{summarize(groups)}</p>
      </PageHero>
      {visibleGroups.map(({ status, heading }) => {
        const { Icon, iconTone, description } = GROUP_STYLE[status];
        return (
          <section key={status} aria-labelledby={`upcoming-${status}`}>
            <SectionHeading
              id={`upcoming-${status}`}
              title={`${heading}（${groups[status].length}件）`}
              Icon={Icon}
              tone={iconTone}
              description={description}
            />
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {groups[status].map((item) => (
                <li key={item.seriesId}>
                  <UpcomingCard item={item} status={status} today={today} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
