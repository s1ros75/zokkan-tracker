'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { CircleCheck, Plus } from 'lucide-react';
import { useState } from 'react';

import { SERIES_CARD_FRAGMENT } from '@/components/series/seriesCardFragment';
import { Button } from '@/components/ui/Button';
import { type FragmentType, getFragmentData } from '@/gql';
import { useDatabase } from '@/storage/DatabaseProvider';
import { requestPersistentStorage } from '@/storage/persist';
import { addToShelf } from '@/storage/shelf';

import { AddToShelfDialog } from './AddToShelfDialog';
import type { AddToShelfFormValues } from './addToShelfSchema';

/**
 * 検索結果のカードに置く「本棚に追加」ボタン。
 * すでに本棚にあれば「本棚にあります」と出す（ブラウザのデータベースの変化を見て、ほかのタブで追加しても切り替わる）。
 */
export function AddToShelfButton({ series: seriesRef }: { series: FragmentType<typeof SERIES_CARD_FRAGMENT> }) {
  const series = getFragmentData(SERIES_CARD_FRAGMENT, seriesRef);
  const db = useDatabase();
  // undefined: 読み込み中、null: 本棚にない
  const entry = useLiveQuery(async () => (await db.shelf.get(series.id)) ?? null, [db, series.id]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');

  const latestVolume = series.volumes.at(-1)?.number ?? null;

  const handleSubmit = async ({ ownedUpTo }: AddToShelfFormValues) => {
    await addToShelf(db, {
      seriesId: series.id,
      title: series.title,
      author: series.author,
      ownedUpTo,
    });
    setOpen(false);
    setMessage(`「${series.title}」を本棚に追加しました`);
    // データを保存し始めたので、消されにくくするようブラウザに頼む（結果は待たない。認められなくても使える）
    void requestPersistentStorage();
  };

  return (
    <div className="flex flex-col items-end gap-1">
      {entry === undefined ? null : entry ? (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
          <CircleCheck aria-hidden className="size-4" />
          本棚にあります
        </span>
      ) : (
        <Button variant="secondary" onClick={() => setOpen(true)}>
          <Plus aria-hidden className="size-4" />
          本棚に追加
        </Button>
      )}
      {/* 追加したことを読み上げる */}
      <p role="status" className="sr-only">
        {message}
      </p>
      {/* 開いている間だけ置き、開くたびに作り直す */}
      {open && (
        <AddToShelfDialog
          seriesTitle={series.title}
          latestVolume={latestVolume}
          onClose={() => setOpen(false)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
