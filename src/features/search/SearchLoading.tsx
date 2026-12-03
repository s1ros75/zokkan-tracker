'use client';

import { LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

/** 経過時間を出し始める秒数 */
const SHOW_ELAPSED_AFTER = 3;
/** 時間がかかる理由を添える秒数 */
const EXPLAIN_AFTER = 10;

/**
 * 検索中の表示。NDLサーチは作品によって数十秒かかることがあるので、
 * 止まっていないことが分かるように経過時間を出し、長くなったら理由を添える。
 */
export function SearchLoading({ query }: { query: string }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div role="status" className="flex flex-col items-center gap-3 text-center text-gray-700">
      <LoaderCircle aria-hidden className="size-8 text-blue-600 motion-safe:animate-spin" />
      <p className="font-semibold text-gray-900">
        「{query}」を検索しています…
        {elapsed >= SHOW_ELAPSED_AFTER && (
          <span className="ml-1 text-sm font-normal text-gray-600">（{elapsed}秒）</span>
        )}
      </p>
      <p className="max-w-md text-sm text-gray-600">
        {elapsed >= EXPLAIN_AFTER
          ? '国立国会図書館サーチで、関連する本の多い作品は最大1分ほどかかります。同じ検索の2回目からは速くなります。'
          : '巻数の多い作品は、初回の検索に時間がかかることがあります。'}
      </p>
    </div>
  );
}
