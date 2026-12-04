/** 案内を出すかどうかの判断に使う、ブラウザの情報 */
export type BrowserInfo = {
  userAgent: string;
  /** 画面のタッチ点の数。iPad の Safari は Mac と同じ userAgent を名乗るので、これで見分ける */
  maxTouchPoints: number;
  /** ホーム画面に追加したアプリとして開いているか */
  standalone: boolean;
};

/** iPhone・iPad か */
export function isIos({ userAgent, maxTouchPoints }: BrowserInfo): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

/**
 * 「ホーム画面に追加」の案内を出すか。
 * iPhone・iPad の Safari で、まだホーム画面のアプリとして開いていないときだけ出す。
 * Safari 以外（Chrome・Firefox・アプリ内ブラウザなど）では「ホーム画面に追加」の手順が違うので出さない。
 */
export function shouldShowInstallHint(info: BrowserInfo): boolean {
  if (info.standalone || !isIos(info)) return false;
  const ua = info.userAgent;
  const isSafari = /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Line\/|FBAN|FBAV|Instagram/.test(ua);
  return isSafari;
}
