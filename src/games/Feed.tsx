import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { ND } from '../theme';
import { Burst, PopIn, Screen, pick, shuffle, useLater, useTalk, useWiggle } from '../ui';
import { Buddy } from '../zk/characters';

/** Every food Grumbo asks for in his own recorded voice ("More banana, please!"). */
const FOODS: [string, string][] = [
  ['apple', '🍎'], ['banana', '🍌'], ['blueberries', '🫐'], ['broccoli', '🥦'], ['carrot', '🥕'], ['cheese', '🧀'],
  ['corn', '🌽'], ['egg', '🥚'], ['honey', '🍯'], ['kiwi', '🥝'], ['milk', '🥛'], ['mushroom', '🍄'],
  ['orange', '🍊'], ['pepper', '🫑'], ['strawberry', '🍓'], ['tomato', '🍅'],
];

/** Snack Time: Grumbo asks for a food, the child finds it on the tray. */
export function Feed({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [want, setWant] = useState(() => pick(FOODS));
  const [tray, setTray] = useState<[string, string][]>(() => makeTray(want));
  const [eaten, setEaten] = useState(0);
  const [busy, setBusy] = useState(false);
  const [flying, setFlying] = useState<string | null>(null);
  const wiggle = useWiggle();
  const [wrong, setWrong] = useState<string | null>(null);

  useEffect(() => {
    speak(`More ${want[0]}, please!`, 'grumbo');
  }, [want, speak]);

  const tap = (f: [string, string]) => {
    if (busy) return;
    if (f[0] !== want[0]) {
      setWrong(f[0]);
      wiggle.go();
      speak('Hmph!', 'grumbo');
      later(1100, () => speak(`More ${want[0]}, please!`, 'grumbo'));
      return;
    }
    setBusy(true);
    setFlying(f[1]);
    play('pop', 0.5);
    later(650, () => {
      setFlying(null);
      speak(eaten % 4 === 3 ? 'Nom nom nom! Ha ha ha!' : 'Nom nom nom!', 'grumbo');
      setEaten((e) => e + 1);
      play('c2', 0.5);
    });
    later(2300, () => {
      const next = pick(FOODS.filter((x) => x[0] !== want[0]));
      setTray(makeTray(next));
      setWant(next);
      setBusy(false);
    });
  };

  return (
    <Screen onBack={onBack} bg="#F1E9FF">
      <View style={styles.wrap}>
        <Pressable accessibilityRole="button" accessibilityLabel="What does Grumbo want?" onPress={() => speak(`More ${want[0]}, please!`, 'grumbo')}>
          <PopIn k={want[0]} style={styles.think}>
            <Text style={{ fontSize: 64 }}>{want[1]}</Text>
          </PopIn>
        </Pressable>
        <View>
          <Buddy id="grumbo" size={190} talking={who === 'grumbo'} onPress={() => speak(`More ${want[0]}, please!`, 'grumbo')} />
          {flying && <Fly emoji={flying} />}
        </View>
        <View style={styles.plate}>
          <Text style={styles.count}>{'😋'.repeat(Math.min(eaten, 8))}</Text>
        </View>
        <View style={styles.tray}>
          {tray.map((f) => (
            <PopIn key={`${want[0]}-${f[0]}`} k={`${want[0]}-${f[0]}`} style={wrong === f[0] ? wiggle.style : undefined}>
              <Pressable accessibilityRole="button" accessibilityLabel={f[0]} onPress={() => tap(f)} style={[styles.food, flying && f[0] === want[0] && { opacity: 0.2 }]}>
                <Text style={{ fontSize: 58 }}>{f[1]}</Text>
              </Pressable>
            </PopIn>
          ))}
        </View>
      </View>
      <Burst k={eaten % 4 === 0 ? eaten : 0} />
    </Screen>
  );
}

function makeTray(want: [string, string]) {
  return shuffle([want, ...shuffle(FOODS.filter((f) => f[0] !== want[0])).slice(0, 2)]);
}

function Fly({ emoji }: { emoji: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 600, useNativeDriver: ND }).start();
  }, [v]);
  return (
    <Animated.Text
      style={{
        position: 'absolute',
        alignSelf: 'center',
        top: 90,
        fontSize: 54,
        opacity: v.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [260, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.2, 0.4] }) }],
      }}
    >
      {emoji}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  think: { backgroundColor: '#fff', borderRadius: 50, paddingHorizontal: 26, paddingVertical: 10 },
  plate: { minHeight: 30 },
  count: { fontSize: 22 },
  tray: { flexDirection: 'row', gap: 14, backgroundColor: '#E0C9A6', padding: 14, borderRadius: 34 },
  food: { width: 92, height: 92, borderRadius: 46, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
