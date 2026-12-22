const values = new Map<string, string>();

export const createMMKV = () => ({
  getString: (key: string) => values.get(key),
  remove: (key: string) => values.delete(key),
  set: (key: string, value: string) => values.set(key, value),
});
