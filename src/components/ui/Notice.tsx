import { CircleAlert, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type NoticeTone = 'error' | 'warning' | 'info';

const TONES: Record<NoticeTone, { Icon: LucideIcon; box: string; icon: string }> = {
  error: {
    Icon: CircleAlert,
    box: 'border-red-200 bg-red-50 text-red-900',
    icon: 'text-red-600',
  },
  warning: {
    Icon: TriangleAlert,
    box: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: 'text-amber-600',
  },
  info: {
    Icon: Info,
    box: 'border-transparent bg-gray-100 text-gray-800',
    icon: 'text-blue-600',
  },
};

type NoticeProps = {
  tone: NoticeTone;
  children: ReactNode;
  /** 出たことを読み上げるか（エラーは alert、途中経過は status） */
  role?: 'alert' | 'status';
  /** アイコンを差し替えるとき */
  Icon?: LucideIcon;
  className?: string;
};

/** エラーや補足を伝える、アイコン付きの角丸の枠 */
export function Notice({ tone, children, role, Icon, className = '' }: NoticeProps) {
  const style = TONES[tone];
  const NoticeIcon = Icon ?? style.Icon;
  return (
    <div role={role} className={`flex items-start gap-3 rounded-2xl border p-4 sm:p-5 ${style.box} ${className}`}>
      <NoticeIcon aria-hidden className={`mt-0.5 size-5 shrink-0 ${style.icon}`} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
