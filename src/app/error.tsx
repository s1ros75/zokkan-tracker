'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';

/** 画面の表示中に想定外のエラーが起きたときの画面（ヘッダーは残る） */
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">表示できませんでした</h1>
      <p className="mt-4 text-gray-800">
        想定外のエラーが起きました。もう一度表示するか、時間をおいてからお試しください。本棚のデータはブラウザに残っています。
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button onClick={() => retry()}>もう一度表示する</Button>
        <Link href="/" className="font-semibold text-blue-800 underline underline-offset-2">
          ホームへ
        </Link>
      </div>
    </main>
  );
}
