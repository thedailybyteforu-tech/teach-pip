import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { say } from '../lib/voice';
import { play, NOTES } from '../lib/sfx';
import { B } from '../theme';
import { Burst, PopIn, Screen, pick, useLater } from '../ui';

const THINGS = ['⭐', '🐞', '🍎', '🐟', '🎈', '🌸', '🐥', '🍪'];

/**
 * Count With Me: tap each thing and hear its number (recorded). When everything is counted,
 * the number shows big. Rounds grow from 1–3 things to up to 10.
 */
export function Count({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const [level, setLevel] = useState(3);
  const [round, setRound] = useState(() => newRound(3));
  const [counted, setCounted] = useState<number[]>([]);
  const [done, setDone] = useState(0);

  useEffect(() => setCounted([]), [round]);

  const tap = (i: number) => {
    if (counted.includes(i)) return;
    const n = counted.length + 1;
    setCounted((c) => [...c, i]);
    say(String(n), 'pip');
    play(NOTES[(NOTES.length - 1 - (n - 1)) % NOTES.length], 0.35);
    if (n === round.n) {
      setDone((d) => d + 1);
      later(900, () => play('c2', 0.6));
      later(2300, () => {
        const next = Math.min(10, level + (done % 2 === 1 ? 1 : 0));
        setLevel(next);
        setRound(newRound(next));
      });
    }
  };

  const all = counted.length === round.n;
  return (
    <Screen onBack={onBack} bg="#E6F6FF">
      <View style={styles.wrap}>
        <View style={styles.numBox}>
          {all ? (
            <PopIn k={done}>
              <Text style={styles.num}>{round.n}</Text>
            </PopIn>
          ) : (
            <Text style={styles.prog}>{counted.length ? counted.length : '👆'}</Text>
          )}
        </View>
        <View style={styles.field}>
          {Array.from({ length: round.n }, (_, i) => {
            const k = counted.indexOf(i);
            return (
              <Pressable key={`${done}-${i}`} accessibilityRole="button" accessibilityLabel="Count this" onPress={() => tap(i)} style={[styles.thing, k >= 0 && styles.thingOn]}>
                <PopIn k={`${done}-${i}-${k}`}>
                  <Text style={styles.emoji}>{round.thing}</Text>
                </PopIn>
                {k >= 0 && <Text style={styles.badge}>{k + 1}</Text>}
              </Pressable>
            );
          })}
        </View>
      </View>
      <Burst k={all ? done : 0} />
    </Screen>
  );
}

function newRound(max: number) {
  return { n: 1 + Math.floor(Math.random() * max), thing: pick(THINGS) };
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, paddingHorizontal: 12 },
  numBox: { height: 130, justifyContent: 'center' },
  num: { fontSize: 120, fontWeight: '900', color: B.ink },
  prog: { fontSize: 70, fontWeight: '900', color: B.sub },
  field: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 420 },
  thing: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  thingOn: { backgroundColor: B.yellow },
  emoji: { fontSize: 50 },
  badge: { position: 'absolute', top: -4, right: -4, backgroundColor: B.ink, color: '#fff', fontWeight: '900', fontSize: 16, width: 28, height: 28, borderRadius: 14, textAlign: 'center', lineHeight: 28, overflow: 'hidden' },
});
