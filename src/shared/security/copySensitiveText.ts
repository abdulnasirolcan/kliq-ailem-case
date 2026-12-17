import { setStringAsync } from 'expo-clipboard';

export const CLIPBOARD_CLEAR_MS = 60_000;

let clearTimer: ReturnType<typeof setTimeout> | undefined;

export async function copySensitiveText(text: string) {
  const isCopied = await setStringAsync(text).catch(() => false);
  if (!isCopied) return false;

  clearTimeout(clearTimer);
  clearTimer = setTimeout(() => {
    clearTimer = undefined;
    void setStringAsync('').catch(() => false);
  }, CLIPBOARD_CLEAR_MS);
  return true;
}
