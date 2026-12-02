export type PersistResult = 'unsupported' | 'already' | 'granted' | 'denied' | 'error';

type StorageLike = Pick<StorageManager, 'persist' | 'persisted'>;

/**
 * 本棚のデータを消されにくくするよう、ブラウザに頼む（navigator.storage.persist()）。
 *
 * ブラウザは空き容量が少なくなるとサイトのデータを消すことがあるが、「永続化」されたデータは消さない。
 * 認めるかどうかはブラウザが決める（Chrome はサイトの使われ方で自動判断、Firefox は確認を出すことがある）。
 * 確認が出ても不自然でないように、本棚に初めて追加したとき（データを保存し始めたとき）に呼ぶ。
 */
export async function requestPersistentStorage(
  storage: StorageLike | undefined = typeof navigator === 'undefined' ? undefined : navigator.storage,
): Promise<PersistResult> {
  if (!storage?.persist || !storage.persisted) return 'unsupported';
  try {
    if (await storage.persisted()) return 'already';
    return (await storage.persist()) ? 'granted' : 'denied';
  } catch {
    return 'error';
  }
}
