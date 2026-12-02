import { z } from 'zod';

/** 巻数がまったく分からないときの上限 */
const FALLBACK_MAX = 999;

/**
 * 「本棚に追加」フォームの入力ルール。
 * 持っている巻数は 0 以上の整数で、分かっている最新巻を超えない。
 */
export function makeAddToShelfSchema(latestVolume: number | null) {
  const max = latestVolume ?? FALLBACK_MAX;
  return z.object({
    ownedUpTo: z
      .number({ error: '巻数を数字で入力してください' })
      .int({ error: '巻数は整数で入力してください' })
      .min(0, { error: '0 以上で入力してください' })
      .max(max, {
        error: latestVolume === null ? `${max} 以下で入力してください` : `最新巻（${max}巻）以下で入力してください`,
      }),
  });
}

export type AddToShelfFormValues = z.infer<ReturnType<typeof makeAddToShelfSchema>>;
