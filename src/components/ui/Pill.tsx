import type { ReactNode } from 'react';

export type PillTone = 'warning' | 'info' | 'accent' | 'neutral' | 'success';

/** 色ごとのクラス。文字の色は、背景に対してコントラストの足りる濃さにする */
const TONE_CLASSES: Record<PillTone, string> = {
  warning: 'bg-amber-100 text-amber-900',
  info: 'bg-blue-100 text-blue-900',
  accent: 'bg-violet-100 text-violet-900',
  neutral: 'bg-gray-100 text-gray-800',
  success: 'bg-emerald-100 text-emerald-900',
};

/** 「発売予定」「未購入」などの小さな丸いラベル */
export function Pill({ tone, children, className = '' }: { tone: PillTone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${TONE_CLASSES[tone]} ${className}`}>
      {children}
    </span>
  );
}
