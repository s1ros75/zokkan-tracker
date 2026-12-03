'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';

import { type AddToShelfFormValues, makeAddToShelfSchema } from './addToShelfSchema';

type AddToShelfDialogProps = {
  seriesTitle: string;
  /** 分かっている最新巻。入力できる巻数の上限で、入力欄の最初の値にもなる */
  latestVolume: number | null;
  onClose: () => void;
  onSubmit: (values: AddToShelfFormValues) => Promise<void> | void;
};

/**
 * 「本棚に追加」のダイアログ。何巻まで持っているかを入力する。
 *
 * - 表示している間だけ置く（開くたびに作り直す）。開いたあとに入力欄を初期値へ戻す処理があると、
 *   すばやく入力した値を初期値で上書きしてしまうため（実際に E2E 用のスクリーンショットで見つかった）
 * - ブラウザ標準の <dialog> を showModal() で開くので、フォーカスの閉じ込めと Esc キーで閉じる動きはブラウザに任せる
 */
export function AddToShelfDialog({ seriesTitle, latestVolume, onClose, onSubmit }: AddToShelfDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  const schema = useMemo(() => makeAddToShelfSchema(latestVolume), [latestVolume]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddToShelfFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ownedUpTo: latestVolume ?? 0 },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const error = errors.ownedUpTo?.message;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Esc キーで閉じたときに、親の状態も閉じたことにする
      onClose={onClose}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl p-0 shadow-xl backdrop:bg-black/40"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 p-6">
        <h2 id={titleId} className="text-lg font-bold text-gray-900">
          本棚に追加
        </h2>
        <p className="font-semibold break-words text-gray-800">{seriesTitle}</p>

        <div className="flex flex-col gap-1">
          <label htmlFor={inputId} className="text-sm font-semibold text-gray-800">
            何巻まで持っていますか
          </label>
          <div className="flex items-center gap-2">
            <input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={0}
              max={latestVolume ?? undefined}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${hintId} ${errorId}` : hintId}
              className="w-24 rounded-lg border border-gray-400 px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-blue-700 aria-invalid:border-red-600"
              {...register('ownedUpTo', { valueAsNumber: true })}
            />
            <span className="text-gray-800">巻まで</span>
          </div>
          <p id={hintId} className="text-sm text-gray-600">
            1巻からその巻までを「持っている」にします。まだ持っていなければ 0 にしてください。
          </p>
          {error && (
            <p id={errorId} role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            キャンセル
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            追加する
          </Button>
        </div>
      </form>
    </dialog>
  );
}
