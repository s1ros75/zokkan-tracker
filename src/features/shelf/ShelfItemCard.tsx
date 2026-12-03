import { BookMarked, CalendarClock } from 'lucide-react';
import Link from 'next/link';

import { Pill } from '@/components/ui/Pill';

import type { ShelfItemSummary } from './summarizeShelfItem';

type ShelfItemCardProps = {
  title: string;
  author: string | null;
  href: string;
  summary: ShelfItemSummary;
  /** 最新巻の情報を読み込み中か */
  loadingLatest?: boolean;
};

/** 本棚の1件。持っている巻と、次の巻の状態を出す */
export function ShelfItemCard({ title, author, href, summary, loadingLatest = false }: ShelfItemCardProps) {
  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-gray-300 bg-white p-4 transition-shadow hover:shadow-md">
      <div>
        <h3 className="font-bold break-words text-gray-900">
          <Link
            href={href}
            className="underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {title}
          </Link>
        </h3>
        {author && <p className="mt-0.5 text-sm text-gray-600">{author}</p>}
      </div>
      <div className="mt-auto flex flex-col gap-1.5 text-sm text-gray-800">
        <p className="flex items-start gap-2">
          <BookMarked aria-hidden className="mt-0.5 size-4 shrink-0 text-violet-600" />
          <span>{summary.owned}</span>
        </p>
        {summary.next ? (
          <p className="flex items-start gap-2">
            <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0 text-blue-600" />
            <span>
              {summary.next.text}
              {summary.next.badge && (
                <Pill tone={summary.next.badge.tone} className="ml-2">
                  {summary.next.badge.label}
                </Pill>
              )}
            </span>
          </p>
        ) : (
          loadingLatest && <p className="text-gray-600">最新巻を確認しています…</p>
        )}
      </div>
    </article>
  );
}
