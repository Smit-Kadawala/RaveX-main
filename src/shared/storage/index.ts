import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV();

export function setItem<T>(key: string, value: T): void {
  storage.set(key, JSON.stringify(value));
}

export function getItem<T>(key: string): T | null {
  try {
    const value = storage.getString(key);
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    storage.remove(key);
    return null;
  }
}

export function removeItem(key: string): void {
  storage.remove(key);
}
