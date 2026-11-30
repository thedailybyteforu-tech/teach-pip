import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { B } from '../theme';
import { Burst, Screen, useTalk } from '../ui';
import { Buddy } from '../zk/characters';

const SIZE = 230;
interface Spot { id: number; x: number; y: number; r: number }
interface Foam { id: number; x: number; y: number }

function muddy(): Spot[] {
  return Array.from({ length: 8 }, (_, i) => ({ id: i, x: 40 + Math.random() * (SIZE - 80), y: 60 + Math.random() * (SIZE - 70), r: 16 + Math.random() * 12 }));
}

/** Bath Time: Pinky jumped in a puddle! Rub the mud away with a finger to make bubbles. */
export function Bath({ onBack }: { onBack: () => void }) {
  const [spots, setSpots] = useState<Spot[]>(muddy);
  const [foam, setFoam] = useState<Foam[]>([]);
  const [clean, setClean] = useState(0);
  const { who, speak } = useTalk();
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const origin = useRef({ x: 0, y: 0 });
  const foamId = useRef(1);
  const last = useRef(0);
  const spotsRef = useRef(spots);
  spotsRef.current = spots;

  const scrub = (x: number, y: number) => {
    const now = Date.now();
    if (now - last.current > 90) {
      last.current = now;
      setFoam((f) => [...f.slice(-24), { id: foamId.current++, x, y }]);
      play('tock', 0.12);
    }
    const left = spotsRef.current.filter((s) => Math.hypot(s.x - x, s.y - y) > s.r + 14);
    if (left.length !== spotsRef.current.length) {
      play('pop', 0.4);
      spotsRef.current = left;
      setSpots(left);
      if (left.length === 0) {
        setClean((c) => c + 1);
        play('c2', 0.6);
        speak('Oink oink! Hello!', 'pinky');
      }
    }
  };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          const { pageX, pageY } = e.nativeEvent;
          box.current?.measureInWindow((bx, by) => {
            origin.current = { x: bx, y: by };
            scrub(pageX - bx, pageY - by);
          });
        },
        onPanResponderMove: (e) => scrub(e.nativeEvent.pageX - origin.current.x, e.nativeEvent.pageY - origin.current.y),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const done = spots.length === 0;
  return (
    <Screen onBack={onBack} bg="#D8F3FF">
      <View style={styles.wrap}>
        <Text style={styles.tip}>{done ? '✨' : '🧽 👆'}</Text>
        <View ref={box} {...responder.panHandlers} style={[styles.tub, { touchAction: 'none' } as object]}>
          <View pointerEvents="none" style={{ marginTop: 4 }}>
            <Buddy id="pinky" size={SIZE - 30} talking={who === 'pinky'} still />
          </View>
          {spots.map((s) => (
            <View key={s.id} pointerEvents="none" style={[styles.mud, { left: s.x - s.r, top: s.y - s.r, width: s.r * 2, height: s.r * 2, borderRadius: s.r }]} />
          ))}
          {foam.map((f) => (
            <Text key={f.id} pointerEvents="none" style={[styles.foam, { left: f.x - 16, top: f.y - 16 }]}>
              🫧
            </Text>
          ))}
        </View>
        <View style={styles.water} />
        {done && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Splash in the puddle again"
            onPress={() => {
              setSpots(muddy());
              setFoam([]);
              play('tock', 0.6);
            }}
            style={styles.again}
          >
            <Text style={styles.againText}>💦 Puddle again!</Text>
          </Pressable>
        )}
      </View>
      <Burst k={clean} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  tip: { fontSize: 40, height: 56 },
  tub: { width: SIZE + 40, height: SIZE + 30, borderRadius: 40, backgroundColor: '#fff', alignItems: 'center', overflow: 'hidden', paddingHorizontal: 20 },
  mud: { position: 'absolute', backgroundColor: '#8B5E3C', opacity: 0.9 },
  foam: { position: 'absolute', fontSize: 30 },
  water: { width: SIZE + 80, height: 40, borderRadius: 20, backgroundColor: B.water, marginTop: -20, zIndex: -1 },
  again: { marginTop: 16, backgroundColor: '#fff', paddingHorizontal: 26, paddingVertical: 14, borderRadius: 30 },
  againText: { fontSize: 22, fontWeight: '800', color: B.ink },
});
