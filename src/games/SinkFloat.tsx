import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { ND } from '../theme';
import { Screen, useLater, useTalk } from '../ui';
import { Buddy } from '../zk/characters';

/** Kiki's recorded lines for each thing ("Here is a rock." … "It sinks!"). */
const THINGS: { name: string; emoji: string; floats: boolean; intro: string }[] = [
  { name: 'rock', emoji: '🪨', floats: false, intro: 'Here is a rock.' },
  { name: 'duck', emoji: '🦆', floats: true, intro: 'Here is a rubber duck.' },
  { name: 'coin', emoji: '🪙', floats: false, intro: 'Here is a coin.' },
  { name: 'leaf', emoji: '🍃', floats: true, intro: 'Here is a leaf.' },
  { name: 'key', emoji: '🔑', floats: false, intro: 'Here is a key.' },
  { name: 'apple', emoji: '🍎', floats: true, intro: 'Here is an apple.' },
  { name: 'spoon', emoji: '🥄', floats: false, intro: 'Here is a spoon.' },
  { name: 'sponge', emoji: '🧽', floats: true, intro: 'Here is a sponge.' },
];
const TANK = 300;
const LINE = 90; // water surface, from the top of the tank

/** Splash! Drop things into the water with Kiki: does it sink or float? */
export function SinkFloat({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [i, setI] = useState(0);
  const [inWater, setInWater] = useState<{ k: number; emoji: string; floats: boolean; x: number }[]>([]);
  const [busy, setBusy] = useState(false);
  const t = THINGS[i % THINGS.length];

  useEffect(() => {
    speak(t.intro, 'kiki');
  }, [i, t.intro, speak]);

  const drop = () => {
    if (busy) return;
    setBusy(true);
    play('pop', 0.5);
    setInWater((w) => [...w.slice(-5), { k: i, emoji: t.emoji, floats: t.floats, x: 30 + ((i * 53) % (TANK - 90)) }]);
    later(900, () => {
      play(t.floats ? 'g' : 'c', 0.6);
      speak(t.floats ? 'It floats!' : 'It sinks!', 'kiki');
    });
    later(2600, () => {
      setI((x) => x + 1);
      setBusy(false);
    });
  };

  return (
    <Screen onBack={onBack} bg="#EAF7FF">
      <View style={styles.wrap}>
        <View style={styles.top}>
          <Buddy id="kiki" size={110} talking={who === 'kiki'} onPress={() => speak('Will it sink or float?', 'kiki')} />
          <Pressable accessibilityRole="button" accessibilityLabel={`Drop the ${t.name} in the water`} onPress={drop} style={[styles.hold, busy && { opacity: 0.3 }]}>
            <Text style={{ fontSize: 76 }}>{t.emoji}</Text>
            <Text style={styles.down}>👇</Text>
          </Pressable>
        </View>
        <View style={styles.tank}>
          <View style={styles.water} />
          {inWater.map((w) => (
            <Dropped key={w.k} {...w} />
          ))}
        </View>
      </View>
    </Screen>
  );
}

function Dropped({ emoji, floats, x }: { emoji: string; floats: boolean; x: number }) {
  const y = useRef(new Animated.Value(-60)).current;
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(y, { toValue: floats ? LINE - 40 : TANK - 70, duration: floats ? 700 : 1300, easing: floats ? Easing.out(Easing.back(2)) : Easing.in(Easing.quad), useNativeDriver: ND }).start();
    if (!floats) return;
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
        Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [y, bob, floats]);
  return (
    <Animated.Text style={{ position: 'absolute', left: x, top: 0, fontSize: 52, transform: [{ translateY: Animated.add(y, bob.interpolate({ inputRange: [0, 1], outputRange: [0, 6] })) }] }}>
      {emoji}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  top: { flexDirection: 'row', alignItems: 'flex-end', gap: 20 },
  hold: { alignItems: 'center', backgroundColor: '#fff', borderRadius: 40, paddingHorizontal: 22, paddingTop: 8 },
  down: { fontSize: 30 },
  tank: { width: TANK, height: TANK, borderRadius: 30, borderWidth: 5, borderColor: '#B8E2F8', backgroundColor: 'rgba(255,255,255,0.6)', overflow: 'hidden' },
  water: { position: 'absolute', left: 0, right: 0, top: LINE, bottom: 0, backgroundColor: '#7FD3F7', opacity: 0.7 },
});
