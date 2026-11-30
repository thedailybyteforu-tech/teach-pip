import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { play, NOTES } from '../lib/sfx';
import { ND } from '../theme';
import { Screen, pick, useTalk } from '../ui';
import { Buddy, CAST, type BuddyId } from '../zk/characters';

const ALL = Object.keys(CAST) as BuddyId[];
const TINTS = ['#FFB3C7', '#A5E4FF', '#C7F2A4', '#FFE59A', '#D4C2FF'];

interface Bub {
  id: number;
  x: number;
  buddy: BuddyId;
  tint: string;
  size: number;
  dur: number;
}

/** Bubble Pop: bubbles drift up with friends inside. Pop one and the friend says hello. */
export function Bubbles({ onBack }: { onBack: () => void }) {
  const [size, setSize] = useState({ w: 360, h: 640 });
  const [bubs, setBubs] = useState<Bub[]>([]);
  const [popped, setPopped] = useState<{ id: number; x: number; y: number; buddy: BuddyId }[]>([]);
  const n = useRef(1);
  const { who, speak } = useTalk();

  useEffect(() => {
    const t = setInterval(() => {
      setBubs((b) => {
        if (b.length >= 6) return b;
        const s = 96 + Math.random() * 40;
        return [...b, { id: n.current++, x: Math.random() * Math.max(10, size.w - s), buddy: pick(ALL), tint: pick(TINTS), size: s, dur: 7000 + Math.random() * 3000 }];
      });
    }, 1100);
    return () => clearInterval(t);
  }, [size.w]);

  const pop = (b: Bub, y: number) => {
    setBubs((all) => all.filter((x) => x.id !== b.id));
    play('pop', 0.7);
    play(pick(NOTES), 0.35);
    speak(CAST[b.buddy].line, b.buddy);
    setPopped((p) => [...p.slice(-2), { id: b.id, x: b.x, y, buddy: b.buddy }]);
  };

  return (
    <Screen onBack={onBack} bg="#DDF3FF">
      <View style={{ flex: 1 }} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {bubs.map((b) => (
          <Bubble key={b.id} b={b} h={size.h} onPop={(y) => pop(b, y)} onGone={() => setBubs((all) => all.filter((x) => x.id !== b.id))} />
        ))}
        {popped.map((p) => (
          <Free key={p.id} x={p.x} y={p.y} buddy={p.buddy} talking={who === p.buddy} onDone={() => setPopped((all) => all.filter((x) => x.id !== p.id))} />
        ))}
      </View>
    </Screen>
  );
}

function Bubble({ b, h, onPop, onGone }: { b: Bub; h: number; onPop: (y: number) => void; onGone: () => void }) {
  const y = useRef(new Animated.Value(h + 20)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const pos = useRef(h + 20);
  useEffect(() => {
    const id = y.addListener(({ value }) => (pos.current = value));
    Animated.timing(y, { toValue: -b.size - 20, duration: b.dur, easing: Easing.linear, useNativeDriver: ND }).start(({ finished }) => finished && onGone());
    const s = Animated.loop(
      Animated.sequence([
        Animated.timing(sway, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
        Animated.timing(sway, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      ]),
    );
    s.start();
    return () => {
      y.removeListener(id);
      s.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View
      style={{ position: 'absolute', left: b.x, top: 0, transform: [{ translateY: y }, { translateX: sway.interpolate({ inputRange: [0, 1], outputRange: [-12, 12] }) }] }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Pop the bubble"
        onPressIn={() => onPop(pos.current)}
        style={[styles.bubble, { width: b.size, height: b.size, borderRadius: b.size / 2, backgroundColor: b.tint + '88', borderColor: b.tint }]}
      >
        <View style={styles.shine} />
        <View style={{ opacity: 0.85 }}>
          <Buddy id={b.buddy} size={b.size * 0.62} still />
        </View>
      </Pressable>
    </Animated.View>
  );
}

/** A friend let out of a bubble: hops, says hi, then floats away. */
function Free({ x, y, buddy, talking, onDone }: { x: number; y: number; buddy: BuddyId; talking: boolean; onDone: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.spring(v, { toValue: 1, friction: 4, useNativeDriver: ND }),
      Animated.delay(1600),
      Animated.timing(v, { toValue: 2, duration: 500, useNativeDriver: ND }),
    ]).start(onDone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x,
        top: Math.max(0, y),
        opacity: v.interpolate({ inputRange: [0, 1, 1.6, 2], outputRange: [0, 1, 1, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0.4, 1.15, 0.6] }) }],
      }}
    >
      <Buddy id={buddy} size={120} talking={talking} still />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: { borderWidth: 3, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shine: { position: 'absolute', top: '14%', left: '18%', width: '22%', height: '14%', borderRadius: 20, backgroundColor: '#fff', opacity: 0.8, transform: [{ rotate: '-30deg' }] },
});
