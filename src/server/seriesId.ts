/**
 * シリーズ ID とシリーズの見分け方（タイトル＋著者）を相互に変換する。
 * BFF はデータベースを持たないので、ID からもう一度 NDLサーチで検索できるように、検索条件をそのまま ID に入れる。
 */
export type SeriesIdentity = { title: string; author: string | null };

export function encodeSeriesId(identity: SeriesIdentity): string {
  return Buffer.from(JSON.stringify([identity.title, identity.author]), 'utf-8').toString('base64url');
}

/** 不正な ID なら null */
export function decodeSeriesId(id: string): SeriesIdentity | null {
  try {
    const value: unknown = JSON.parse(Buffer.from(id, 'base64url').toString('utf-8'));
    if (
      Array.isArray(value) &&
      value.length === 2 &&
      typeof value[0] === 'string' &&
      value[0] !== '' &&
      (typeof value[1] === 'string' || value[1] === null)
    ) {
      return { title: value[0], author: value[1] };
    }
  } catch {
    // JSON として読めない ID
  }
  return null;
}
