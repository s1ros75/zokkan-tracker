'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useId, useState } from 'react';

import { Button } from '@/components/ui/Button';

/** タイトルの検索フォーム。送信すると /search?q=... に移動する */
export function SearchForm({ initialQuery = '' }: { initialQuery?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const inputId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed === '') return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="mx-auto flex w-full max-w-xl flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-semibold text-gray-800">
        漫画のタイトル
      </label>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-500"
          />
          <input
            id={inputId}
            type="search"
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="例：葬送のフリーレン"
            className="w-full rounded-xl border border-gray-300 bg-white py-3 pr-3 pl-10 text-base shadow-sm focus-visible:border-blue-700 focus-visible:outline-2 focus-visible:outline-blue-700"
          />
        </div>
        <Button type="submit" className="rounded-xl px-5 text-base">
          検索
        </Button>
      </div>
    </form>
  );
}
