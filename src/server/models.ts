import type { Series } from '@/domain/series';

/** GraphQL の Series 型の元になるデータ。ドメインのシリーズに ID を付けたもの */
export type SeriesModel = Series & { id: string };
