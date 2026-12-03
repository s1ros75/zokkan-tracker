import type { LucideIcon } from 'lucide-react';

export type Feature = {
  Icon: LucideIcon;
  tone: string;
  title: string;
  text: string;
};

/** 灰色の角丸の帯に、アイコン・見出し・説明を横に並べる（狭い画面では縦） */
export function FeatureStrip({ features }: { features: readonly Feature[] }) {
  return (
    <ul className="grid gap-4 rounded-2xl bg-gray-100 p-5 sm:grid-cols-3 sm:p-6">
      {features.map(({ Icon, tone, title, text }) => (
        <li key={title} className="flex items-start gap-3">
          <Icon aria-hidden className={`mt-0.5 size-5 shrink-0 ${tone}`} />
          <div>
            <p className="font-bold text-gray-900">{title}</p>
            <p className="mt-0.5 text-sm text-gray-700">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
