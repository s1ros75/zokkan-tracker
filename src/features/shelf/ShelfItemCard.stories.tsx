import preview from '../../../.storybook/preview';

import { ShelfItemCard } from './ShelfItemCard';

const meta = preview.meta({
  title: 'Shelf/ShelfItemCard',
  component: ShelfItemCard,
  args: { title: '葬送のフリーレン', author: '山田鐘人', href: '/series/frieren' },
});

export const NotPurchased = meta.story({
  args: {
    summary: {
      owned: '14巻まで持っています',
      next: { text: '15巻が発売済みです（2025年12月）', badge: { label: '未購入', tone: 'warning' } },
    },
  },
});

export const ComingSoon = meta.story({
  args: {
    title: 'ONE PIECE',
    author: '尾田栄一郎',
    summary: {
      owned: '115巻まで持っています',
      next: { text: '116巻は2026年12月4日発売', badge: { label: 'まもなく発売', tone: 'info' } },
    },
  },
});

export const Later = meta.story({
  args: { summary: { owned: '3巻まで持っています', next: { text: '4巻は2027年3月発売予定' } } },
});

export const UpToDate = meta.story({
  args: {
    summary: {
      owned: '15巻まで持っています',
      next: { text: '分かっている最新巻まで持っています', badge: { label: '最新巻まで', tone: 'success' } },
    },
  },
});

export const UnknownDate = meta.story({
  args: {
    summary: {
      owned: '7巻まで持っています（抜け: 3巻・4巻）',
      next: { text: '8巻の発売日は未定です', badge: { label: '未定', tone: 'neutral' } },
    },
  },
});

export const LoadingLatest = meta.story({
  args: { summary: { owned: '14巻まで持っています', next: null }, loadingLatest: true },
});
