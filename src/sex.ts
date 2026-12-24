// Which body to show. Remembered on this device, so it follows the visitor from page to page.
import { useSyncExternalStore } from 'react';
export type Sex = 'male' | 'female';
const KEY = 'stretchit-body';
const listeners = new Set<() => void>();
let now: Sex = 'male';
try { if (localStorage.getItem(KEY) === 'female') now = 'female'; } catch { /* storage can be blocked */ }
export function setSex(s: Sex) {
  now = s;
  try { localStorage.setItem(KEY, s); } catch { /* the choice still holds until the page is reloaded */ }
  listeners.forEach((f) => f());
}
export const useSex = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => now);
