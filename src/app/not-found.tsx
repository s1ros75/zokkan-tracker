import { FileQuestion } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHero } from '@/components/layout/PageHero';
import { PageMain } from '@/components/layout/PageMain';
import { buttonClasses } from '@/components/ui/Button';
import { IconBadge } from '@/components/ui/IconBadge';

export const metadata: Metadata = {
  title: 'ページが見つかりません | 続刊トラッカー',
};

export default function NotFound() {
  return (
    <PageMain>
      <div className="flex flex-col items-center gap-6">
        <IconBadge Icon={FileQuestion} tone="gray" size="lg" />
        <PageHero title="ページが見つかりません">
          <p>URL が間違っているか、ページが移動した可能性があります。</p>
        </PageHero>
        <Link href="/" className={buttonClasses('primary')}>
          ホーム（発売予定）へ
        </Link>
      </div>
    </PageMain>
  );
}
