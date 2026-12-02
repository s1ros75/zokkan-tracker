import Link from 'next/link';

import type { BadgeTone, ShelfItemSummary } from './summarizeShelfItem';

const BADGE_CLASSES: Record<BadgeTone, string> = {
  warning: 'bg-amber-100 text-amber-900',
  info: 'bg-blue-100 text-blue-800',
  neutral: 'bg-gray-100 text-gray-800',
  success: 'bg-green-100 text-green-800',
};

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
    <article className="rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="text-base font-bold break-words">
        <Link href={href} className="text-gray-900 underline-offset-2 hover:underline">
          {title}
        </Link>
      </h3>
      {author && <p className="mt-1 text-sm text-gray-600">{author}</p>}
      <p className="mt-2 text-sm text-gray-800">{summary.owned}</p>
      {summary.next ? (
        <p className="mt-1 text-sm text-gray-800">
          {summary.next.text}
          {summary.next.badge && (
            <span
              className={`ml-2 rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE_CLASSES[summary.next.badge.tone]}`}
            >
              {summary.next.badge.label}
            </span>
          )}
        </p>
      ) : (
        loadingLatest && <p className="mt-1 text-sm text-gray-600">最新巻を確認しています…</p>
      )}
    </article>
  );
}
