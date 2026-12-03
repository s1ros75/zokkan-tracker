import type { LucideIcon } from 'lucide-react';

export type IconTone = 'amber' | 'blue' | 'violet' | 'emerald' | 'gray' | 'red';

const TONE_CLASSES: Record<IconTone, string> = {
  amber: 'bg-amber-50 text-amber-600',
  blue: 'bg-blue-50 text-blue-600',
  violet: 'bg-violet-50 text-violet-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  gray: 'bg-gray-100 text-gray-500',
  red: 'bg-red-50 text-red-600',
};

/** 淡い色の角丸の四角に入れたアイコン（飾りなので読み上げない） */
export function IconBadge({ Icon, tone, size = 'md' }: { Icon: LucideIcon; tone: IconTone; size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'size-14 rounded-2xl' : 'size-10 rounded-lg';
  const icon = size === 'lg' ? 'size-7' : 'size-5';
  return (
    <span className={`flex shrink-0 items-center justify-center ${box} ${TONE_CLASSES[tone]}`}>
      <Icon aria-hidden className={icon} />
    </span>
  );
}
