import type { Metadata } from 'next';

import { ShelfList } from '@/features/shelf/ShelfList';

export const metadata: Metadata = { title: '本棚 | 続刊トラッカー' };

// S03 本棚
export default function ShelfPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">本棚</h1>
      <div className="mt-4">
        <ShelfList />
      </div>
    </main>
  );
}
