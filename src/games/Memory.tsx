import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { B, ND } from '../theme';
import { Burst, Screen, shuffle, useLater, useTalk } from '../ui';
import { Buddy, CAST, type BuddyId } from '../zk/characters';

const ALL = Object.keys(CAST) as BuddyId[];
interface Card { k: number; id: BuddyId }

/** Memory Match with Kiki: turn cards over two at a time to find pairs of friends. Starts with 2 pairs. */
export function Memory({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [pairs, setPairs] = useState(2);
  const [cards, setCards] = useState<Card[]>(() => deal(2));
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<number[]>([]);
  const [won, setWon] = useState(0);
  const lock = useRef(false);

  useEffect(() => {
    speak('Find two the same!', 'kiki');
  }, [cards, speak]);

  const flip = (i: number) => {
    if (lock.current || open.includes(i) || done.includes(i)) return;
    play('tock', 0.5);
    const now = [...open, i];
    setOpen(now);
    if (now.length < 2) return;
    lock.current = true;
    const [a, b] = now;
    if (cards[a].id === cards[b].id) {
      const d = [...done, a, b];
      later(400, () => {
        setDone(d);
        setOpen([]);
        lock.current = false;
        play('c2', 0.5);
        if (d.length === cards.length) {
          speak('You found them all!', 'kiki');
          setWon((w) => w + 1);
          later(2600, () => {
            const p = Math.min(4, pairs + 1);
            setPairs(p);
            setDone([]);
            setCards(deal(p));
          });
        } else speak('A match!', 'kiki');
      });
    } else {
      later(500, () => speak('Ooh, not the same.', 'kiki'));
      later(1500, () => {
        setOpen([]);
        lock.current = false;
      });
    }
  };

  const size = cards.length <= 4 ? 140 : cards.length <= 6 ? 116 : 96;
  return (
    <Screen onBack={onBack} bg="#F0FAE6">
      <View style={styles.top}>
        <Buddy id="kiki" size={96} talking={who === 'kiki'} onPress={() => speak('Find two the same!', 'kiki')} />
      </View>
      <View style={styles.grid}>
        {cards.map((c, i) => (
          <Flip key={`${c.k}`} up={open.includes(i) || done.includes(i)} matched={done.includes(i)} size={size} onPress={() => flip(i)}>
            <Buddy id={c.id} size={size * 0.7} still />
          </Flip>
        ))}
      </View>
      <Burst k={won} />
    </Screen>
  );
}

function deal(pairs: number): Card[] {
  const ids = shuffle(ALL).slice(0, pairs);
  return shuffle([...ids, ...ids]).map((id, k) => ({ id, k: Math.random() * 1e9 + k }));
}

function Flip({ up, matched, size, onPress, children }: { up: boolean; matched: boolean; size: number; onPress: () => void; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(up ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: up ? 1 : 0, duration: 260, useNativeDriver: ND }).start();
  }, [up, v]);
  const front = v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0, 1] });
  const back = v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] });
  const sx = v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.05, 1] });
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Card" onPress={onPress} style={{ width: size, height: size * 1.2 }}>
      <Animated.View style={[styles.card, { opacity: back, transform: [{ scaleX: sx }] }]}>
        <Text style={{ fontSize: size * 0.4 }}>❓</Text>
      </Animated.View>
      <Animated.View style={[styles.card, styles.face, matched && styles.matched, { opacity: front, transform: [{ scaleX: sx }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', paddingTop: 30, height: 160, justifyContent: 'flex-end' },
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', gap: 12, padding: 12 },
  card: { ...StyleSheet.absoluteFill, borderRadius: 24, backgroundColor: '#8CD867', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#fff' },
  face: { backgroundColor: '#fff', borderColor: '#DDEFD0', justifyContent: 'flex-end', paddingBottom: 6 },
  matched: { borderColor: B.sun },
});
