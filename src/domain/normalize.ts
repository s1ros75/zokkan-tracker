/**
 * 書誌データの表記ゆれをそろえる。
 * NDLサーチは「２０１２．１２」「ＯＮＥ　ＰＩＥＣＥ」のような全角の英数字・記号を返すことがあるので、
 * 比較や巻数の取り出しの前に半角へ変換する。
 * 「～」はタイトルの飾りとして使われるので変換しない（「薬屋のひとりごと～猫猫の後宮謎解き手帳～」など）。
 */
export function toHalfWidth(text: string): string {
  return text
    .replace(/[！-｝]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/　/g, ' ');
}
