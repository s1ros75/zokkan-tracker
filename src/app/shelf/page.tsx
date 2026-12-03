import type { Metadata } from 'next';

import { PageHero } from '@/components/layout/PageHero';
import { PageMain } from '@/components/layout/PageMain';
import { BackupPanel } from '@/features/backup/BackupPanel';
import { ShelfList } from '@/features/shelf/ShelfList';

export const metadata: Metadata = { title: '本棚 | 続刊トラッカー' };

// S03 本棚
export default function ShelfPage() {
  return (
    <PageMain>
      <PageHero title="本棚">
        <p>集めている漫画と、持っている巻の一覧です。</p>
      </PageHero>
      <div className="mt-10">
        <ShelfList />
      </div>
      <div className="mt-12">
        <BackupPanel />
      </div>
    </PageMain>
  );
}
