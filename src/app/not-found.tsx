import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'ページが見つかりません | 続刊トラッカー' };

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">ページが見つかりません</h1>
      <p className="mt-4 text-gray-800">URL が間違っているか、ページが移動した可能性があります。</p>
      <p className="mt-4">
        <Link href="/" className="font-semibold text-blue-800 underline underline-offset-2">
          ホーム（発売予定）へ
        </Link>
      </p>
    </main>
  );
}
