import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { Burst, PopIn, Screen, pick, useLater, useTalk, useWiggle } from '../ui';
import { Buddy } from '../zk/characters';

const THINGS = ['🐘', '🍎', '⭐', '🐶', '🚗', '🎈', '🐟', '🌸', '🧸', '🦒'];

/** Big and Small with Zoomi: two of the same thing; tap the big one or the small one. */
export function BigSmall({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [round, setRound] = useState(() => make());
  const [won, setWon] = useState(0);
  const [done, setDone] = useState(false);
  const wiggle = useWiggle();
  const ask = () => speak(round.want === 'big' ? 'Tap the big one!' : 'Tap the small one!', 'zoomi');

  useEffect(() => {
    setDone(false);
    const t = setTimeout(ask, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const tap = (which: 'big' | 'small') => {
    if (done) return;
    if (which === round.want) {
      setDone(true);
      play(which === 'big' ? 'c' : 'c2', 0.7);
      speak(which === 'big' ? "That's the big one!" : "That's the small one!", 'zoomi');
      setWon((w) => w + 1);
      later(2000, () => setRound(make()));
    } else {
      wiggle.go();
      speak('Try again!', 'zoomi');
      later(900, ask);
    }
  };

  const items = round.bigFirst ? (['big', 'small'] as const) : (['small', 'big'] as const);
  return (
    <Screen onBack={onBack} bg="#EFFAF1">
      <View style={styles.top}>
        <Buddy id="zoomi" size={110} talking={who === 'zoomi'} onPress={ask} />
      </View>
      <View style={styles.row}>
        {items.map((w) => (
          <PopIn key={`${won}-${w}`} k={`${won}-${w}`}>
            <Pressable accessibilityRole="button" accessibilityLabel={`The ${w} one`} onPress={() => tap(w)} style={[styles.card, done && w === round.want && styles.on]}>
              <View style={w !== round.want ? undefined : undefined}>
                <Text style={{ fontSize: w === 'big' ? 130 : 52 }}>{round.thing}</Text>
              </View>
            </Pressable>
          </PopIn>
        ))}
      </View>
      <View style={[styles.row, { flex: 0 }]}>
        <View style={wiggle.style}>
          <Text style={styles.hint}>{round.want === 'big' ? '🔍 BIG' : '🔍 small'}</Text>
        </View>
      </View>
      <Burst k={won} />
    </Screen>
  );
}

function make() {
  return { thing: pick(THINGS), want: Math.random() < 0.5 ? ('big' as const) : ('small' as const), bigFirst: Math.random() < 0.5 };
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', paddingTop: 60, height: 220, justifyContent: 'flex-end' },
  row: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16 },
  card: { width: 170, height: 200, borderRadius: 34, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: 'transparent' },
  on: { borderColor: '#FCC419' },
  hint: { fontSize: 26, fontWeight: '900', color: '#3A2E5C', paddingBottom: 40 },
});
