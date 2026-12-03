import type { LucideIcon } from 'lucide-react';

import { IconBadge, type IconTone } from '@/components/ui/IconBadge';

type SectionHeadingProps = {
  id: string;
  title: string;
  Icon: LucideIcon;
  tone: IconTone;
  description?: string;
};

/** 区切りの見出し。左に淡い色のアイコン、右に見出しと短い説明を置く */
export function SectionHeading({ id, title, Icon, tone, description }: SectionHeadingProps) {
  return (
    <div className="flex items-center gap-3">
      <IconBadge Icon={Icon} tone={tone} />
      <div>
        <h2 id={id} className="text-lg font-bold text-gray-900">
          {title}
        </h2>
        {description && <p className="text-sm text-gray-600">{description}</p>}
      </div>
    </div>
  );
}
