import { requestPersistentStorage } from './persist';

const storage = (persisted: boolean, grant: boolean) => {
  const persist = jest.fn(async () => grant);
  return { persist, persisted: jest.fn(async () => persisted) };
};

describe('requestPersistentStorage', () => {
  it('まだ永続化されていなければ頼み、認められたら granted', async () => {
    const s = storage(false, true);
    await expect(requestPersistentStorage(s)).resolves.toBe('granted');
    expect(s.persist).toHaveBeenCalledTimes(1);
  });

  it('断られたら denied', async () => {
    await expect(requestPersistentStorage(storage(false, false))).resolves.toBe('denied');
  });

  it('すでに永続化されていれば、もう頼まない', async () => {
    const s = storage(true, true);
    await expect(requestPersistentStorage(s)).resolves.toBe('already');
    expect(s.persist).not.toHaveBeenCalled();
  });

  it('対応していないブラウザでは何もしない', async () => {
    await expect(requestPersistentStorage(undefined)).resolves.toBe('unsupported');
  });

  it('エラーになっても、画面の操作は止めない', async () => {
    const s = { persist: jest.fn(async () => true), persisted: jest.fn(async () => Promise.reject(new Error('失敗'))) };
    await expect(requestPersistentStorage(s)).resolves.toBe('error');
  });
});
