import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { B } from '../theme';
import { Burst, PopIn, Screen, useLater, useTalk } from '../ui';
import { Buddy } from '../zk/characters';

type Paint = 'red' | 'yellow' | 'blue' | 'white';
const POTS: Record<Paint, string> = { red: '#F03E3E', yellow: '#FCC419', blue: '#1C7ED6', white: '#FFFFFF' };

/** Every pair Mona says in her recorded voice, and the colour it makes. */
function mix(a: Paint, b: Paint): { name: string; color: string } {
  if (a === b) return { name: a, color: POTS[a] };
  const k = [a, b].sort().join('+');
  const M: Record<string, [string, string]> = {
    'red+yellow': ['orange', '#FD7E14'],
    'blue+red': ['purple', '#8F5BD7'],
    'blue+yellow': ['green', '#40C057'],
    'red+white': ['pink', '#F783AC'],
    'blue+white': ['light blue', '#74C0FC'],
    'white+yellow': ['light yellow', '#FFEC99'],
  };
  const [name, color] = M[k];
  return { name, color };
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Colour Mix with Mona: tap two paint pots and see (and hear) the colour they make. */
export function PaintMix({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [first, setFirst] = useState<Paint | null>(null);
  const [result, setResult] = useState<{ name: string; color: string; n: number } | null>(null);
  const [n, setN] = useState(0);
  const [splats, setSplats] = useState<string[]>([]);

  const tap = (p: Paint) => {
    play('pop', 0.4);
    if (!first) {
      setFirst(p);
      setResult(null);
      return;
    }
    const m = mix(first, p);
    const line = first === p ? `${cap(first)} and ${p} is still ${p}.` : `${cap(first)} and ${p} make ${m.name}.`;
    setResult({ ...m, n: n + 1 });
    setN((x) => x + 1);
    setFirst(null);
    later(300, () => speak(line, 'mona'));
    later(400, () => play('c2', 0.5));
    setSplats((s) => [...s.slice(-11), m.color]);
  };

  return (
    <Screen onBack={onBack} bg="#FFF5EC">
      <View style={styles.wrap}>
        <View style={styles.row}>
          <Buddy id="mona" size={110} talking={who === 'mona'} onPress={() => speak('What color will we make?', 'mona')} />
          <View style={styles.bowl}>
            {result ? (
              <PopIn k={result.n}>
                <View style={[styles.blob, { backgroundColor: result.color }]} />
              </PopIn>
            ) : first ? (
              <View style={[styles.blob, styles.half, { backgroundColor: POTS[first] }]} />
            ) : (
              <Text style={{ fontSize: 50 }}>🎨</Text>
            )}
          </View>
        </View>
        <View style={styles.pots}>
          {(Object.keys(POTS) as Paint[]).map((p) => (
            <Pressable key={p} accessibilityRole="button" accessibilityLabel={`${p} paint`} onPress={() => tap(p)} style={({ pressed }) => [styles.pot, { backgroundColor: POTS[p] }, first === p && styles.potOn, pressed && { transform: [{ scale: 0.92 }] }]}>
              <Text style={styles.brush}>🖌️</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.wall}>
          {splats.map((c, i) => (
            <View key={i} style={[styles.splat, { backgroundColor: c }]} />
          ))}
        </View>
      </View>
      <Burst k={result?.n ?? 0} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 26, paddingTop: 30 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 18 },
  bowl: { width: 170, height: 170, borderRadius: 85, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 6, borderColor: '#EADBC8' },
  blob: { width: 130, height: 130, borderRadius: 65, borderWidth: 2, borderColor: 'rgba(0,0,0,0.08)' },
  half: { width: 80, height: 80 },
  pots: { flexDirection: 'row', gap: 14 },
  pot: { width: 78, height: 78, borderRadius: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#EADBC8' },
  potOn: { borderColor: B.ink, transform: [{ scale: 1.08 }] },
  brush: { fontSize: 30 },
  wall: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', maxWidth: 320, minHeight: 60 },
  splat: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)' },
});
