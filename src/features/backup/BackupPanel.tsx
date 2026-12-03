'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { Download, HardDriveDownload, Upload } from 'lucide-react';
import { type ChangeEvent, useId, useRef, useState } from 'react';

import { SectionHeading } from '@/components/layout/SectionHeading';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { todayInJapan } from '@/lib/releaseDate';
import { backupFileName, createBackup, MAX_BACKUP_BYTES, parseBackup, restoreBackup } from '@/storage/backup';
import { useDatabase } from '@/storage/DatabaseProvider';

type Message = { tone: 'success' | 'error'; text: string } | null;

/** 文字列をファイルとしてダウンロードさせる */
function download(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/**
 * 本棚のバックアップ。本棚はこのブラウザの中にしかないので、ファイルに書き出して別の端末や消えたときに戻せるようにする。
 * 読み込みは、ファイルにあるシリーズだけを上書きし、今の本棚のほかのシリーズは残す。
 */
export function BackupPanel() {
  const db = useDatabase();
  const count = useLiveQuery(() => db.shelf.count(), [db]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const descriptionId = useId();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const handleExport = async () => {
    const backup = await createBackup(db);
    download(backupFileName(todayInJapan()), JSON.stringify(backup, null, 2));
    setMessage({ tone: 'success', text: `${backup.series.length}シリーズをファイルに書き出しました。` });
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    // 同じファイルをもう一度選んでも change が起きるように、選んだ状態を戻す
    input.value = '';
    if (!file) return;

    if (file.size > MAX_BACKUP_BYTES) {
      setMessage({
        tone: 'error',
        text: 'ファイルが大きすぎます。続刊トラッカーで書き出したファイルを選んでください。',
      });
      return;
    }

    setBusy(true);
    try {
      const parsed = parseBackup(await file.text());
      if (!parsed.ok) {
        setMessage({ tone: 'error', text: parsed.message });
        return;
      }
      const total = parsed.backup.series.length;
      const confirmed = window.confirm(
        `バックアップの${total}シリーズを本棚に読み込みます。\n同じシリーズがすでにある場合は、持っている巻をファイルの内容で置き換えます。`,
      );
      if (!confirmed) return;

      const { added, updated } = await restoreBackup(db, parsed.backup);
      setMessage({
        tone: 'success',
        text: `読み込みました（新しく追加: ${added}シリーズ、上書き: ${updated}シリーズ）。`,
      });
    } catch {
      setMessage({ tone: 'error', text: '読み込めませんでした。もう一度お試しください。' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      id="backup"
      aria-labelledby="backup-heading"
      className="scroll-mt-6 rounded-2xl border border-gray-300 bg-white p-5 sm:p-6"
    >
      <SectionHeading
        id="backup-heading"
        title="バックアップ"
        Icon={HardDriveDownload}
        tone="emerald"
        description="本棚はこのブラウザの中にだけ保存しています。"
      />
      <p id={descriptionId} className="mt-4 text-sm leading-relaxed text-gray-700">
        ファイルに書き出しておくと、ブラウザのデータが消えたときや、別の端末・ブラウザで使うときに読み込んで戻せます。読み込むと、ファイルにあるシリーズだけを上書きし、今の本棚のほかのシリーズは残します。
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={handleExport} disabled={!count} aria-describedby={descriptionId}>
          <Download aria-hidden className="size-4" />
          ファイルに書き出す
        </Button>
        <Button
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy}
          aria-describedby={descriptionId}
        >
          <Upload aria-hidden className="size-4" />
          ファイルから読み込む
        </Button>
        {/* ファイルを選ぶ欄は見せず、上のボタンから開く */}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFile}
          className="sr-only"
          tabIndex={-1}
          aria-label="バックアップのファイル"
        />
      </div>
      {count === 0 && <p className="mt-2 text-sm text-gray-600">本棚が空のときは、書き出すものがありません。</p>}
      {/* 結果を読み上げる（成功は status、失敗は alert） */}
      <div role="status" aria-live="polite">
        {message?.tone === 'success' && (
          <Notice tone="info" className="mt-4 text-sm">
            {message.text}
          </Notice>
        )}
      </div>
      {message?.tone === 'error' && (
        <Notice tone="error" role="alert" className="mt-4 text-sm">
          {message.text}
        </Notice>
      )}
    </section>
  );
}
