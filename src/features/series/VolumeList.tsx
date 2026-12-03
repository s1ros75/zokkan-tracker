'use client';

import { useState } from 'react';

import { Pill } from '@/components/ui/Pill';
import { formatReleaseDate } from '@/domain/releaseDate';

import type { VolumeRow } from './buildVolumeRows';

type VolumeListProps = {
  rows: VolumeRow[];
  /** 本棚にあるときだけ、持っているかどうかを付け外しできる */
  editable: boolean;
  onToggle?: (volumeNumber: number, owned: boolean) => void;
};

function VolumeInfo({ row }: { row: VolumeRow }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-700">
      <span>{row.releaseDate ? formatReleaseDate(row.releaseDate) : '発売日の情報なし'}</span>
      {row.isUpcoming && <Pill tone="info">発売予定</Pill>}
      {row.hasSpecialEdition && <Pill tone="neutral">特装版あり</Pill>}
    </span>
  );
}

/**
 * クリックした直後の値。データベースへの保存が画面に反映されるまでの間だけ使う。
 * base はクリックしたときのデータベースの値で、データベースの値がそこから変わったら（保存が反映されたら）使わない
 */
type Pending = Record<number, { checked: boolean; base: boolean }>;

/** シリーズ詳細の巻の一覧。本棚にあれば、巻ごとに「持っている」を付け外しできる */
export function VolumeList({ rows, editable, onToggle }: VolumeListProps) {
  // チェックはクリックしたらすぐ切り替える（保存は後ろで行う）。待たせると、押しても変わらないように見えるため
  const [pending, setPending] = useState<Pending>({});
  const isChecked = (row: VolumeRow) => {
    const p = pending[row.number];
    return p && p.base === row.owned ? p.checked : row.owned;
  };

  if (rows.length === 0) {
    return <p className="text-center text-gray-700">巻の情報がありません。</p>;
  }

  const list = (
    <ul className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-300 bg-white">
      {rows.map((row) => (
        <li key={row.number} className="has-[input:checked]:bg-blue-50/50">
          {editable ? (
            <label className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-gray-50">
              <input
                type="checkbox"
                checked={isChecked(row)}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setPending((prev) => ({
                    ...prev,
                    [row.number]: { checked, base: row.owned },
                  }));
                  onToggle?.(row.number, checked);
                }}
                className="size-5 accent-blue-700"
              />
              <span className="w-16 shrink-0 text-lg font-bold text-gray-900">{row.number}巻</span>
              <VolumeInfo row={row} />
            </label>
          ) : (
            <div className="flex items-center gap-3 px-4 py-3">
              <span className="w-16 shrink-0 text-lg font-bold text-gray-900">{row.number}巻</span>
              <VolumeInfo row={row} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return editable ? (
    <fieldset>
      <legend className="mb-3 text-sm text-gray-700">
        持っている巻にチェックを入れてください。変更はすぐ保存されます。
      </legend>
      {list}
    </fieldset>
  ) : (
    list
  );
}
