import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { play } from '../lib/sfx';
import { Burst, PopIn, Screen, pick, shuffle, useLater, useTalk, useWiggle } from '../ui';
import { Buddy } from '../zk/characters';

const COLOURS: Record<string, string> = {
  red: '#F03E3E', orange: '#FD7E14', yellow: '#FCC419', green: '#40C057',
  blue: '#228BE6', purple: '#8F5BD7', pink: '#F783AC', brown: '#9C6644',
};
const NAMES = Object.keys(COLOURS);

/** Colour Finder with Mona: she asks for a colour; tap the balloon of that colour. */
export function ColourFind({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [n, setN] = useState(3);
  const [round, setRound] = useState(() => make(3));
  const [won, setWon] = useState(0);
  const [popped, setPopped] = useState<string | null>(null);
  const wiggle = useWiggle();
  const [wrong, setWrong] = useState<string | null>(null);

  useEffect(() => {
    setPopped(null);
    const t = setTimeout(() => speak(`Find ${round.want}!`, 'mona'), 400);
    return () => clearTimeout(t);
  }, [round, speak]);

  const tap = (c: string) => {
    if (popped) return;
    if (c === round.want) {
      setPopped(c);
      play('pop', 0.7);
      speak(won % 3 === 2 ? `That's ${c}! Well done!` : `That's ${c}!`, 'mona');
      setWon((w) => w + 1);
      later(2000, () => {
        const next = won >= 5 ? 4 : won >= 2 ? 3 : n;
        setN(next);
        setRound(make(next, round.want));
      });
    } else {
      setWrong(c);
      wiggle.go();
      play('tock', 0.5);
      speak(`That one is ${c}. Find ${round.want}!`, 'mona');
    }
  };

  return (
    <Screen onBack={onBack} bg="#FFF7EE">
      <View style={styles.top}>
        <Buddy id="mona" size={120} talking={who === 'mona'} onPress={() => speak(`Find ${round.want}!`, 'mona')} />
      </View>
      <View style={styles.row}>
        {round.choices.map((c) => (
          <PopIn key={`${won}-${c}`} k={`${won}-${c}`} style={wrong === c ? wiggle.style : undefined}>
            <Pressable accessibilityRole="button" accessibilityLabel={c} onPress={() => tap(c)} style={[styles.balloonWrap, popped === c && { opacity: 0 }]}>
              <View style={[styles.balloon, { backgroundColor: COLOURS[c] }]}>
                <View style={styles.shine} />
              </View>
              <View style={[styles.knot, { borderBottomColor: COLOURS[c] }]} />
              <View style={styles.string} />
            </Pressable>
          </PopIn>
        ))}
      </View>
      <Burst k={won} />
    </Screen>
  );
}

function make(n: number, last?: string) {
  const want = pick(NAMES.filter((x) => x !== last));
  return { want, choices: shuffle([want, ...shuffle(NAMES.filter((x) => x !== want)).slice(0, n - 1)]) };
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', paddingTop: 50, height: 230, justifyContent: 'flex-end' },
  row: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 18, paddingHorizontal: 10 },
  balloonWrap: { alignItems: 'center', padding: 4 },
  balloon: { width: 96, height: 116, borderRadius: 58 },
  shine: { position: 'absolute', top: 16, left: 20, width: 18, height: 28, borderRadius: 10, backgroundColor: '#fff', opacity: 0.45 },
  knot: { width: 0, height: 0, borderLeftWidth: 9, borderRightWidth: 9, borderBottomWidth: 12, borderLeftColor: 'transparent', borderRightColor: 'transparent', marginTop: -4, transform: [{ rotate: '180deg' }] },
  string: { width: 2, height: 60, backgroundColor: '#B8A99A' },
});
