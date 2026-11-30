import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { play, NOTES } from '../lib/sfx';
import { B, TILES } from '../theme';
import { PopIn, Screen, useTalk } from '../ui';
import { Buddy } from '../zk/characters';

/** Mona says each of these in her own recorded voice ("A is for apple."). */
const ABC: [string, string, string][] = [
  ['A', 'apple', '🍎'], ['B', 'banana', '🍌'], ['C', 'cat', '🐱'], ['D', 'duck', '🦆'], ['E', 'egg', '🥚'], ['F', 'frog', '🐸'],
  ['G', 'grapes', '🍇'], ['H', 'hippo', '🦛'], ['I', 'ice cream', '🍦'], ['J', 'juice', '🧃'], ['K', 'kiwi', '🥝'], ['L', 'lion', '🦁'],
  ['M', 'moon', '🌙'], ['N', 'nose', '👃'], ['O', 'octopus', '🐙'], ['P', 'penguin', '🐧'], ['Q', 'queen', '👑'], ['R', 'rainbow', '🌈'],
  ['S', 'sun', '☀️'], ['T', 'tiger', '🐯'], ['U', 'umbrella', '☂️'], ['V', 'violin', '🎻'], ['W', 'whale', '🐋'], ['X', 'xylophone', '🎼'],
  ['Y', 'yo yo', '🪀'], ['Z', 'zebra', '🦓'],
];

/** ABC with Mona: one big letter and picture at a time; tap to hear it, arrows or the strip to move. */
export function ABCGame({ onBack }: { onBack: () => void }) {
  const [i, setI] = useState(0);
  const { who, speak } = useTalk();
  const [L, word, pic] = ABC[i];
  const sayIt = () => speak(`${L} is for ${word}.`, 'mona');
  useEffect(() => {
    sayIt();
    play(NOTES[i % NOTES.length], 0.3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);
  const go = (d: number) => setI((x) => (x + d + ABC.length) % ABC.length);

  return (
    <Screen onBack={onBack} bg="#FFF0E0">
      <View style={styles.wrap}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${L} is for ${word}`} onPress={sayIt}>
          <PopIn k={i} style={[styles.card, { backgroundColor: TILES[i % TILES.length] }]}>
            <Text style={styles.letter}>
              {L}
              <Text style={styles.small}>{L.toLowerCase()}</Text>
            </Text>
            <Text style={styles.pic}>{pic}</Text>
          </PopIn>
        </Pressable>
        <View style={styles.arrows}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back one letter" onPress={() => go(-1)} style={styles.arrow}>
            <Text style={styles.arrowText}>◀</Text>
          </Pressable>
          <Buddy id="mona" size={96} talking={who === 'mona'} onPress={sayIt} />
          <Pressable accessibilityRole="button" accessibilityLabel="Next letter" onPress={() => go(1)} style={styles.arrow}>
            <Text style={styles.arrowText}>▶</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stripBox} contentContainerStyle={styles.strip}>
          {ABC.map(([l], k) => (
            <Pressable key={l} accessibilityRole="button" onPress={() => setI(k)} style={[styles.chip, k === i && styles.chipOn]}>
              <Text style={[styles.chipText, k === i && { color: '#fff' }]}>{l}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingTop: 30 },
  card: { width: 280, height: 300, borderRadius: 44, alignItems: 'center', justifyContent: 'center', gap: 4 },
  letter: { fontSize: 120, fontWeight: '900', color: B.ink, lineHeight: 140 },
  small: { fontSize: 70, color: B.sub },
  pic: { fontSize: 100 },
  arrows: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  arrow: { width: 78, height: 78, borderRadius: 39, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  arrowText: { fontSize: 34, color: B.ink },
  stripBox: { flexGrow: 0, alignSelf: "stretch" },
  strip: { gap: 6, paddingHorizontal: 12, paddingVertical: 6 },
  chip: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: B.ink },
  chipText: { fontSize: 20, fontWeight: '800', color: B.ink },
});
