import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export interface Settings {
  /** Minutes of play before Snoozle says it's rest time. 0 = no limit. */
  limit: number;
  sound: boolean;
}

export interface Data {
  settings: Settings;
  /** How many times each game was opened, for the grown-ups' page. */
  plays: Record<string, number>;
  /** Days the app was used (YYYY-MM-DD). */
  days: string[];
}

const KEY = 'zkbaby.v1';
const EMPTY: Data = { settings: { limit: 0, sound: true }, plays: {}, days: [] };

const Ctx = createContext<{ data: Data; setSettings: (s: Partial<Settings>) => void; played: (game: string) => void }>({
  data: EMPTY,
  setSettings: () => {},
  played: () => {},
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const d = JSON.parse(raw) as Partial<Data>;
          setData({ ...EMPTY, ...d, settings: { ...EMPTY.settings, ...d.settings } });
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const today = new Date().toISOString().slice(0, 10);
  const setSettings = (s: Partial<Settings>) => setData((d) => ({ ...d, settings: { ...d.settings, ...s } }));
  const played = (game: string) =>
    setData((d) => ({
      ...d,
      plays: { ...d.plays, [game]: (d.plays[game] ?? 0) + 1 },
      days: d.days.includes(today) ? d.days : [...d.days.slice(-59), today],
    }));

  return <Ctx.Provider value={{ data, setSettings, played }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
