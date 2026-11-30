import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { play } from '../lib/sfx';
import { ND } from '../theme';
import { Burst, PopIn, Screen, pick, shuffle, useLater, useTalk, useWiggle } from '../ui';
import { Buddy } from '../zk/characters';

type Shape = 'circle' | 'square' | 'triangle' | 'star' | 'heart' | 'moon';
const ALL: Shape[] = ['circle', 'square', 'triangle', 'star', 'heart', 'moon'];
const COLOR: Record<Shape, string> = { circle: '#FF6B6B', square: '#4DABF7', triangle: '#69DB7C', star: '#FCC419', heart: '#F783AC', moon: '#B197FC' };

export function ShapeIcon({ s, size, color, hole }: { s: Shape; size: number; color?: string; hole?: boolean }) {
  const fill = hole ? '#5B4636' : color ?? COLOR[s];
  const op = hole ? 0.85 : 1;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {s === 'circle' && <Circle cx={50} cy={50} r={42} fill={fill} opacity={op} />}
      {s === 'square' && <Rect x={10} y={10} width={80} height={80} rx={10} fill={fill} opacity={op} />}
      {s === 'triangle' && <Path d="M50 8 L94 88 L6 88 Z" fill={fill} opacity={op} strokeLinejoin="round" />}
      {s === 'star' && <Path d="M50 5 L62 37 L96 38 L69 59 L79 93 L50 73 L21 93 L31 59 L4 38 L38 37 Z" fill={fill} opacity={op} />}
      {s === 'heart' && <Path d="M50 90 C10 62 2 40 14 24 C26 8 44 14 50 28 C56 14 74 8 86 24 C98 40 90 62 50 90 Z" fill={fill} opacity={op} />}
      {s === 'moon' && <Path d="M62 6 A44 44 0 1 0 94 70 A36 36 0 1 1 62 6 Z" fill={fill} opacity={op} />}
    </Svg>
  );
}

/** Shape Sorter with Roarbow: drop the shape into the hole that fits it. */
export function Shapes({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [round, setRound] = useState(() => make(3));
  const [won, setWon] = useState(0);
  const [dropped, setDropped] = useState(false);
  const wiggle = useWiggle();
  const [wrong, setWrong] = useState<Shape | null>(null);
  const fall = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setDropped(false);
    fall.setValue(0);
    const t = setTimeout(() => speak(`Find the ${round.want}!`, 'roarbow'), 400);
    return () => clearTimeout(t);
  }, [round, speak, fall]);

  const tap = (s: Shape) => {
    if (dropped) return;
    if (s === round.want) {
      setDropped(true);
      Animated.timing(fall, { toValue: 1, duration: 500, useNativeDriver: ND }).start();
      later(450, () => play('tock', 0.8));
      later(500, () => speak(`It fits! A ${s}!`, 'roarbow'));
      setWon((w) => w + 1);
      later(2400, () => setRound(make(won >= 3 ? 4 : 3, round.want)));
    } else {
      setWrong(s);
      wiggle.go();
      speak('Try another one!', 'roarbow');
    }
  };

  return (
    <Screen onBack={onBack} bg="#EEF6FF">
      <View style={styles.top}>
        <Buddy id="roarbow" size={110} talking={who === 'roarbow'} onPress={() => speak(`Find the ${round.want}!`, 'roarbow')} />
        <Animated.View style={{ opacity: fall.interpolate({ inputRange: [0, 0.9, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, 260] }) }, { scale: fall.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] }) }] }}>
          <PopIn k={won}>
            <ShapeIcon s={round.want} size={110} />
          </PopIn>
        </Animated.View>
      </View>
      <View style={styles.box}>
        {round.holes.map((s) => (
          <Pressable key={`${won}-${s}`} accessibilityRole="button" accessibilityLabel={`${s} hole`} onPress={() => tap(s)} style={styles.hole}>
            <Animated.View style={wrong === s ? wiggle.style : undefined}>
              <ShapeIcon s={s} size={84} hole />
            </Animated.View>
          </Pressable>
        ))}
      </View>
      <Burst k={won} />
    </Screen>
  );
}

function make(n: number, last?: Shape) {
  const want = pick(ALL.filter((x) => x !== last));
  return { want, holes: shuffle([want, ...shuffle(ALL.filter((x) => x !== want)).slice(0, n - 1)]) };
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 20, paddingTop: 70, height: 260, zIndex: 2 },
  box: { marginTop: 40, marginHorizontal: 20, backgroundColor: '#D9A066', borderRadius: 30, padding: 18, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16, borderBottomWidth: 10, borderBottomColor: '#B07A45' },
  hole: { width: 108, height: 108, borderRadius: 22, backgroundColor: '#E8BC86', alignItems: 'center', justifyContent: 'center' },
});
