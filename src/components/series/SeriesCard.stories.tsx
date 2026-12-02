import { frieren, longTitle, maomao, onePiece } from '../../../mocks/data/series';
import preview from '../../../.storybook/preview';
import { makeFragmentData } from '@/gql';

import { Button } from '../ui/Button';

import { SeriesCard } from './SeriesCard';
import { SERIES_CARD_FRAGMENT } from './seriesCardFragment';

const meta = preview.meta({
  title: 'Series/SeriesCard',
  component: SeriesCard,
  args: { today: '2026-12-02' },
});

/** 最新巻が発売前なら「発売予定」と出す */
export const Upcoming = meta.story({
  args: { series: makeFragmentData(onePiece, SERIES_CARD_FRAGMENT) },
});

/** 最新巻が発売済み */
export const Released = meta.story({
  args: { series: makeFragmentData(frieren, SERIES_CARD_FRAGMENT) },
});

/** 最新巻が特装版しかない（ポストカード付きの23巻） */
export const SpecialEditionOnly = meta.story({
  args: { series: makeFragmentData(maomao, SERIES_CARD_FRAGMENT) },
});

/** 長いタイトル・発売日未定 */
export const LongTitleAndUnknownDate = meta.story({
  args: { series: makeFragmentData(longTitle, SERIES_CARD_FRAGMENT) },
});

/** 操作ボタン付き */
export const WithAction = meta.story({
  args: {
    series: makeFragmentData(frieren, SERIES_CARD_FRAGMENT),
    action: <Button variant="secondary">本棚に追加</Button>,
  },
});
