import { makeAddToShelfSchema } from './addToShelfSchema';

const errorOf = (schema: ReturnType<typeof makeAddToShelfSchema>, value: unknown) => {
  const result = schema.safeParse({ ownedUpTo: value });
  return result.success ? null : result.error.issues[0].message;
};

describe('makeAddToShelfSchema', () => {
  const schema = makeAddToShelfSchema(15);

  it.each([0, 1, 15])('%i 巻は受け付ける', (value) => {
    expect(errorOf(schema, value)).toBeNull();
  });

  it.each([
    [Number.NaN, '巻数を数字で入力してください'], // 入力欄が空のとき（valueAsNumber は NaN になる）
    [2.5, '巻数は整数で入力してください'],
    [-1, '0 以上で入力してください'],
    [16, '最新巻（15巻）以下で入力してください'],
  ])('%p はエラー「%s」', (value, message) => {
    expect(errorOf(schema, value)).toBe(message);
  });

  it('最新巻が分からなければ 999 巻まで受け付ける', () => {
    const unknown = makeAddToShelfSchema(null);
    expect(errorOf(unknown, 999)).toBeNull();
    expect(errorOf(unknown, 1000)).toBe('999 以下で入力してください');
  });
});
