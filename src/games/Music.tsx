import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { play, type Sfx } from '../lib/sfx';
import { ND } from '../theme';
import { Screen, useTalk } from '../ui';
import { Buddy, type BuddyId } from '../zk/characters';

const BARS: { note: Sfx; color: string }[] = [
  { note: 'c', color: '#FF6B6B' }, { note: 'd', color: '#FFA94D' }, { note: 'e', color: '#FFD43B' },
  { note: 'g', color: '#69DB7C' }, { note: 'a', color: '#4DABF7' }, { note: 'c2', color: '#B197FC' },
];
const BAND: BuddyId[] = ['bobble', 'peely', 'puddle'];

/** Rainbow Band: a xylophone of six notes (any order sounds nice), and the band dances along. */
export function Music({ onBack }: { onBack: () => void }) {
  const { who, speak } = useTalk();
  const hops = useRef(BAND.map(() => new Animated.Value(0))).current;
  const dance = (i: number) => {
    const v = hops[i % hops.length];
    v.setValue(0);
    Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 120, useNativeDriver: ND }),
      Animated.spring(v, { toValue: 0, friction: 3, useNativeDriver: ND }),
    ]).start();
  };
  const lines: Record<string, string> = { bobble: 'La la la!', peely: 'Peel out! Time to dance!', puddle: 'Waddle waddle! Copy me!' };

  return (
    <Screen onBack={onBack} bg="#FFF8E1">
      <View style={styles.band}>
        {BAND.map((id, i) => (
          <Animated.View key={id} style={{ transform: [{ translateY: hops[i].interpolate({ inputRange: [0, 1], outputRange: [0, -30] }) }, { rotate: hops[i].interpolate({ inputRange: [0, 1], outputRange: ['0deg', i % 2 ? '8deg' : '-8deg'] }) }] }}>
            <Buddy id={id} size={104} still talking={who === id} onPress={() => speak(lines[id], id)} />
          </Animated.View>
        ))}
      </View>
      <View style={styles.xylo}>
        {BARS.map((b, i) => (
          <Pressable
            key={b.note}
            accessibilityRole="button"
            accessibilityLabel={`Note ${i + 1}`}
            onPressIn={() => {
              play(b.note, 0.8);
              dance(i);
            }}
            style={({ pressed }) => [styles.bar, { backgroundColor: b.color, height: 250 - i * 22 }, pressed && { transform: [{ scale: 0.94 }] }]}
          >
            <View style={styles.peg} />
            <View style={styles.peg} />
          </Pressable>
        ))}
      </View>
      <Text style={styles.hint}>🎵</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  band: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 70, height: 250, alignItems: 'flex-end' },
  xylo: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingHorizontal: 10 },
  bar: { width: 48, borderRadius: 16, justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, borderWidth: 3, borderColor: 'rgba(0,0,0,0.08)' },
  peg: { width: 12, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.8)' },
  hint: { textAlign: 'center', fontSize: 30, paddingBottom: 20 },
});
