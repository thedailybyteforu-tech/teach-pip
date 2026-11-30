import { useEffect, useState } from 'react';

/** Tells a character on screen to show its cheering pose for a moment. */
const listeners = new Set<(id: string) => void>();
export function cheer(id: string) {
  listeners.forEach((l) => l(id));
}
export function useCheer(id: string, ms = 2200): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    const l = (who: string) => {
      if (who !== id) return;
      setOn(true);
      if (t) clearTimeout(t);
      t = setTimeout(() => setOn(false), ms);
    };
    listeners.add(l);
    return () => {
      listeners.delete(l);
      if (t) clearTimeout(t);
    };
  }, [id, ms]);
  return on;
}
