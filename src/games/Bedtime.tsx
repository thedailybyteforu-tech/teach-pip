import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { play, type Sfx } from '../lib/sfx';
import { ND } from '../theme';
import { Screen, useLater, useTalk } from '../ui';
import { Buddy } from '../zk/characters';

const TUNE: Sfx[] = ['e', 'g', 'a', 'g', 'e', 'd', 'c', 'd', 'e', 'd', 'c'];
const STARS = [
  { x: '12%', y: 40 }, { x: '30%', y: 90 }, { x: '52%', y: 30 }, { x: '72%', y: 80 }, { x: '86%', y: 30 }, { x: '20%', y: 160 }, { x: '64%', y: 150 },
] as const;

/** Sleepy Time with Snoozle: switch off the lamp, hear a soft tune, tap the stars. A calm way to finish. */
export function Bedtime({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [night, setNight] = useState(false);
  const dark = useRef(new Animated.Value(0)).current;
  const playing = useRef(false);

  useEffect(() => {
    speak('Snoozle is sleepy, eyes so low.', 'snoozle');
  }, [speak]);

  const lullaby = () => {
    if (playing.current) return;
    playing.current = true;
    TUNE.forEach((n, i) => later(i * 650, () => play(n, 0.3)));
    later(TUNE.length * 650, () => (playing.current = false));
  };

  const lamp = () => {
    const on = !night;
    setNight(on);
    play('tock', 0.4);
    Animated.timing(dark, { toValue: on ? 1 : 0, duration: 1200, useNativeDriver: false }).start();
    if (on) {
      later(900, () => speak('Night night, slow.', 'snoozle'));
      later(2600, lullaby);
    }
  };

  const bg = dark.interpolate({ inputRange: [0, 1], outputRange: ['#FFE8D6', '#22245A'] });
  return (
    <Screen onBack={onBack} bg="#22245A">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bg }]} />
      <Animated.View style={[styles.sky, { opacity: dark }]} pointerEvents={night ? 'auto' : 'none'}>
        <Text style={styles.moon}>🌙</Text>
        {STARS.map((s, i) => (
          <Star key={i} x={s.x} y={s.y} note={TUNE[i % TUNE.length]} />
        ))}
      </Animated.View>
      <View style={styles.room}>
        <Pressable accessibilityRole="button" accessibilityLabel={night ? 'Lamp on' : 'Lamp off'} onPress={lamp} style={styles.lamp}>
          <Text style={{ fontSize: 66, opacity: night ? 0.5 : 1 }}>{night ? '🕯️' : '💡'}</Text>
        </Pressable>
        <View style={styles.bed}>
          <Buddy id="snoozle" size={170} still={night} talking={who === 'snoozle'} onPress={() => speak('A big yawn: Ahhh, hummm.', 'snoozle')} />
          <View style={styles.blanket} />
          {night && <Zzz />}
        </View>
      </View>
    </Screen>
  );
}

function Star({ x, y, note }: { x: string; y: number; note: Sfx }) {
  const s = useRef(new Animated.Value(1)).current;
  const tap = () => {
    play(note, 0.35);
    s.setValue(1.6);
    Animated.spring(s, { toValue: 1, friction: 3, useNativeDriver: ND }).start();
  };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Star" onPress={tap} style={{ position: 'absolute', left: x as `${number}%`, top: y + 60, padding: 8 }}>
      <Animated.Text style={{ fontSize: 34, transform: [{ scale: s }] }}>⭐</Animated.Text>
    </Pressable>
  );
}

function Zzz() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2600, useNativeDriver: ND }));
    a.start();
    return () => a.stop();
  }, [v]);
  return (
    <Animated.Text
      style={{
        position: 'absolute',
        right: 10,
        top: 0,
        fontSize: 34,
        color: '#fff',
        opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [20, -50] }) }],
      }}
    >
      💤
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  sky: { ...StyleSheet.absoluteFill },
  moon: { position: 'absolute', top: 70, right: 30, fontSize: 60 },
  room: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 60 },
  lamp: { position: 'absolute', left: 24, bottom: 260, padding: 10 },
  bed: { alignItems: 'center' },
  blanket: { width: 260, height: 70, borderRadius: 30, backgroundColor: '#A5B4FC', marginTop: -60, borderWidth: 4, borderColor: '#818CF8' },
});
