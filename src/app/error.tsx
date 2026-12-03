'use client';

import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';

import { PageHero } from '@/components/layout/PageHero';
import { PageMain } from '@/components/layout/PageMain';
import { Button, buttonClasses } from '@/components/ui/Button';
import { IconBadge } from '@/components/ui/IconBadge';

/** 画面の表示中に想定外のエラーが起きたときの画面（ヘッダーは残る） */
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <PageMain>
      <div className="flex flex-col items-center gap-6">
        <IconBadge Icon={TriangleAlert} tone="red" size="lg" />
        <PageHero title="表示できませんでした">
          <p>
            想定外のエラーが起きました。もう一度表示するか、時間をおいてからお試しください。本棚のデータはブラウザに残っています。
          </p>
        </PageHero>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button onClick={() => retry()}>もう一度表示する</Button>
          <Link href="/" className={buttonClasses('secondary')}>
            ホームへ
          </Link>
        </div>
      </div>
    </PageMain>
  );
}
