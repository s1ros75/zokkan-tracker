'use client';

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
    <form role="search" onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-semibold text-gray-800">
        漫画のタイトル
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="例：葬送のフリーレン"
          className="min-w-0 flex-1 rounded-md border border-gray-400 px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-blue-700"
        />
        <Button type="submit">検索</Button>
      </div>
    </form>
  );
}
