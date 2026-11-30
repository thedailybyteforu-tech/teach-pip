import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { play, NOTES } from '../lib/sfx';
import { Burst, PopIn, Screen, pick, useTalk } from '../ui';
import { Buddy } from '../zk/characters';

const SIZE = 250;
/** What Pinky can wear, where it sits on her (as a share of the picture) and what she says. */
const ITEMS: { id: string; emoji: string; x: number; y: number; size: number; line: string; slot: string }[] = [
  { id: 'hat', emoji: '🎩', x: 0.5, y: 0.02, size: 96, line: 'Ooh, a hat!', slot: 'head' },
  { id: 'crown', emoji: '👑', x: 0.5, y: 0.04, size: 84, line: 'A crown!', slot: 'head' },
  { id: 'bow', emoji: '🎀', x: 0.26, y: 0.12, size: 60, line: 'A bow!', slot: 'ear' },
  { id: 'glasses', emoji: '🕶️', x: 0.5, y: 0.25, size: 84, line: 'Ooh, glasses!', slot: 'eyes' },
  { id: 'scarf', emoji: '🧣', x: 0.5, y: 0.46, size: 90, line: 'A scarf!', slot: 'neck' },
  { id: 'flowers', emoji: '💐', x: 0.82, y: 0.6, size: 70, line: 'Flowers!', slot: 'hand' },
];

/** Dress Up Pinky: tap clothes to put them on (tap again to take off). */
export function DressUp({ onBack }: { onBack: () => void }) {
  const { who, speak } = useTalk();
  const [on, setOn] = useState<Record<string, string>>({});
  const [n, setN] = useState(0);

  const wear = (it: (typeof ITEMS)[number]) => {
    const next = { ...on };
    if (next[it.slot] === it.id) {
      delete next[it.slot];
      play('pop', 0.3);
      setOn(next);
      return;
    }
    next[it.slot] = it.id;
    setOn(next);
    play(NOTES[ITEMS.indexOf(it) % NOTES.length], 0.5);
    const count = Object.keys(next).length;
    speak(count >= 3 && n % 2 === 0 ? `${it.line} ${pick(['Looking good!', 'I love it!', 'So silly!'])}` : it.line, 'pinky');
    setN((x) => x + 1);
  };

  const worn = ITEMS.filter((it) => on[it.slot] === it.id);
  return (
    <Screen onBack={onBack} bg="#FFEEF5">
      <View style={styles.stage}>
        <View style={{ width: SIZE, height: SIZE * 1.25 }}>
          <View style={{ position: 'absolute', bottom: 0 }}>
            <Buddy id="pinky" size={SIZE} still plain talking={who === 'pinky'} onPress={() => speak(worn.length ? 'Thank you!' : 'Oink oink! Hello!', 'pinky')} />
          </View>
          {worn.map((it) => (
            <PopIn key={it.id} k={it.id} style={{ position: 'absolute', left: it.x * SIZE - it.size / 2, top: it.y * SIZE * 1.25 }}>
              <Text style={{ fontSize: it.size }}>{it.emoji}</Text>
            </PopIn>
          ))}
        </View>
      </View>
      <View style={styles.rack}>
        {ITEMS.map((it) => (
          <Pressable key={it.id} accessibilityRole="button" accessibilityLabel={it.id} onPress={() => wear(it)} style={[styles.item, on[it.slot] === it.id && styles.itemOn]}>
            <Text style={{ fontSize: 44 }}>{it.emoji}</Text>
          </Pressable>
        ))}
      </View>
      <Burst k={worn.length >= 4 ? n : 0} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 40 },
  rack: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, padding: 16, paddingBottom: 30 },
  item: { width: 78, height: 78, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'transparent' },
  itemOn: { borderColor: '#F783AC' },
});
