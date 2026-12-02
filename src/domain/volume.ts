import { toHalfWidth } from './normalize';

/** 書誌データ1件から読み取った、シリーズ名・巻数・別の版かどうか */
export type ParsedVolume = {
  /** シリーズ名（巻数や版の説明を除いたタイトル） */
  seriesTitle: string;
  /** 巻数。読み取れないとき（「上」「下」、漢数字、番外編など）は null */
  volumeNumber: number | null;
  /** 特装版・限定版など、通常版とは別の版か */
  isSpecialEdition: boolean;
};

const SPECIAL_EDITION_WORDS = /特装版|限定版|特別版|同梱版|付き|付属/;

/**
 * NDLサーチの巻数の欄（dcndl:volume）から巻数を読む。
 * 例: "VOL.10" / "Vol. 10" / "巻114" / "17" / "第3巻"
 */
export function parseVolumeField(volume: string): number | null {
  const text = toHalfWidth(volume).trim();
  const match = text.match(/^(?:vol\.?\s*|巻\s*|第\s*)?(\d+)(?:\s*巻)?$/i);
  return match ? Number(match[1]) : null;
}

/**
 * タイトルの末尾にある巻数を読む。近刊データは巻数の欄が空で、タイトルに巻数が入っている。
 * 例: "ONE PIECE 116" / "小蘭回想録(2)" / "小蘭回想録(2)特装版 小冊子付き"
 *
 * 巻数のあとに文字が続く場合（"23 ポストカード" など）は、通常版とは別の版とみなす。
 */
function parseTitleVolume(title: string): { seriesTitle: string; volumeNumber: number; trailing: string } | null {
  // シリーズ名は最長一致にして、最後の数字を巻数として扱う（"東京 2020 物語 3" なら 3）
  const match = title.match(/^(.*\S)\s*(?:\((\d+)\)|\s(\d+)巻?)(\D*)$/);
  if (!match) return null;
  const [, seriesTitle, inParens, afterSpace, trailing] = match;
  return { seriesTitle, volumeNumber: Number(inParens ?? afterSpace), trailing: trailing.trim() };
}

/** 書誌データのタイトルと巻数の欄から、シリーズ名・巻数・別の版かどうかを読み取る */
export function parseVolume(title: string, volumeField?: string): ParsedVolume {
  const normalizedTitle = toHalfWidth(title).replace(/\s+/g, ' ').trim();
  const hasSpecialWord = SPECIAL_EDITION_WORDS.test(normalizedTitle);
  const fromField = volumeField ? parseVolumeField(volumeField) : null;
  const fromTitle = parseTitleVolume(normalizedTitle);

  if (fromField !== null) {
    // タイトルにも同じ巻数が付いていれば、シリーズ名からは外す
    const seriesTitle = fromTitle?.volumeNumber === fromField ? fromTitle.seriesTitle : normalizedTitle;
    return { seriesTitle, volumeNumber: fromField, isSpecialEdition: hasSpecialWord };
  }

  if (fromTitle) {
    return {
      seriesTitle: fromTitle.seriesTitle,
      volumeNumber: fromTitle.volumeNumber,
      isSpecialEdition: hasSpecialWord || fromTitle.trailing !== '',
    };
  }

  return { seriesTitle: normalizedTitle, volumeNumber: null, isSpecialEdition: hasSpecialWord };
}
