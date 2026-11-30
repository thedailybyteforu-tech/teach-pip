import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { ND } from '../theme';
import { Screen, useTalk } from '../ui';
import { Buddy } from '../zk/characters';

/** Rio names each one and its sound ("The train goes choo choo!"). */
const RIDES: { id: string; emoji: string; line: string; lane: 'road' | 'sky' | 'sea' }[] = [
  { id: 'car', emoji: '🚗', line: 'The car goes beep beep!', lane: 'road' },
  { id: 'train', emoji: '🚂', line: 'The train goes choo choo!', lane: 'road' },
  { id: 'fire truck', emoji: '🚒', line: 'The fire truck goes nee naw!', lane: 'road' },
  { id: 'bus', emoji: '🚌', line: 'The bus goes beep beep!', lane: 'road' },
  { id: 'bike', emoji: '🚲', line: 'The bike goes ring ring!', lane: 'road' },
  { id: 'boat', emoji: '⛵', line: 'The boat goes toot toot!', lane: 'sea' },
  { id: 'plane', emoji: '✈️', line: 'The plane goes zoom!', lane: 'sky' },
  { id: 'rocket', emoji: '🚀', line: 'The rocket goes whoosh!', lane: 'sky' },
];
type Ride = (typeof RIDES)[number];

/** Beep Beep with Rio: tap a vehicle and watch it go across, with its sound. */
export function Vehicles({ onBack }: { onBack: () => void }) {
  const { who, speak } = useTalk();
  const [width, setWidth] = useState(390);
  const [going, setGoing] = useState<{ k: number; r: Ride }[]>([]);
  const n = useRef(0);
  const go = (r: Ride) => {
    speak(r.line, 'rio');
    play('pop', 0.3);
    const k = n.current++;
    setGoing((g) => [...g.slice(-4), { k, r }]);
  };
  return (
    <Screen onBack={onBack} bg="#D6F0FF">
      <View style={{ flex: 1 }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={styles.sky}>
          <Text style={styles.cloud}>☁️</Text>
          <Text style={[styles.cloud, { left: '62%', top: 40 }]}>☁️</Text>
          <View style={styles.rio}>
            <Buddy id="rio" size={90} talking={who === 'rio'} onPress={() => speak('Tweet tweet! Look at my rainbow!', 'rio')} />
          </View>
        </View>
        <View style={styles.sea} />
        <View style={styles.road}>
          <View style={styles.dash} />
        </View>
        {going.map((g) => (
          <Drive key={g.k} ride={g.r} width={width} onDone={() => setGoing((all) => all.filter((x) => x.k !== g.k))} />
        ))}
      </View>
      <View style={styles.garage}>
        {RIDES.map((r) => (
          <Pressable key={r.id} accessibilityRole="button" accessibilityLabel={r.id} onPress={() => go(r)} style={({ pressed }) => [styles.btn, pressed && { transform: [{ scale: 0.92 }] }]}>
            <Text style={{ fontSize: 42 }}>{r.emoji}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function Drive({ ride, width, onDone }: { ride: Ride; width: number; onDone: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: ride.id === 'rocket' ? 1800 : 3000, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }).start(onDone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const top = ride.lane === 'sky' ? 120 : ride.lane === 'sea' ? 200 : 318;
  const up = ride.id === 'rocket' ? v.interpolate({ inputRange: [0, 1], outputRange: [120, -220] }) : 0;
  return (
    <Animated.Text
      pointerEvents="none"
      style={{
        position: 'absolute',
        top,
        left: 0,
        fontSize: 76,
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [width + 20, -120] }) }, { translateY: up as never }, { scaleX: ride.id === 'rocket' ? 1 : 1 }],
      }}
    >
      {ride.emoji}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  sky: { height: 240 },
  cloud: { position: 'absolute', left: '14%', top: 70, fontSize: 60, opacity: 0.9 },
  rio: { position: 'absolute', right: 14, top: 60 },
  sea: { height: 80, backgroundColor: '#74C0FC' },
  road: { height: 110, backgroundColor: '#868E96', justifyContent: 'center', borderTopWidth: 10, borderTopColor: '#8CD867' },
  dash: { height: 6, marginHorizontal: 10, borderRadius: 3, backgroundColor: '#fff', opacity: 0.7 },
  garage: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, padding: 14, paddingBottom: 26, backgroundColor: '#C9E7F8' },
  btn: { width: 74, height: 74, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
