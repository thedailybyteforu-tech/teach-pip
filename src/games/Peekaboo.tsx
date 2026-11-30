import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { B, ND } from '../theme';
import { Burst, Screen, pick, useLater, useTalk } from '../ui';
import { Buddy, type BuddyId } from '../zk/characters';

/** Friends with a recorded "Shh, I am hiding!" and "… is here!". */
const HIDERS: { id: BuddyId; here: string }[] = [
  { id: 'roarbow', here: 'Roarbow is here!' }, { id: 'mona', here: 'Mona is here!' }, { id: 'kiki', here: 'Kiki is here!' },
  { id: 'puddle', here: 'Puddle is here!' }, { id: 'grumbo', here: 'Grumbo is here!' }, { id: 'bloop', here: 'Bloop is here!' },
  { id: 'nibbles', here: 'Nibbles is here!' }, { id: 'pinky', here: 'Pinky is here!' }, { id: 'rio', here: 'Rio is here!' },
  { id: 'brocco', here: 'Brocco is here!' }, { id: 'peely', here: 'Peely is here!' }, { id: 'zoomi', here: "It's me, Zoomi!" },
];
const SURPRISE = ['🦋', '🐞', '🐝', '🐸', '🐿️', '🌸'];
const COVERS = ['🌳', '🎁', '🧺'];

/** Peekaboo: a friend hides behind one of three bushes. Tap to find them. Other bushes hide little surprises. */
export function Peekaboo({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [round, setRound] = useState(() => ({ n: 0, hider: pick(HIDERS), spot: Math.floor(Math.random() * 3), cover: 0 }));
  const [open, setOpen] = useState<boolean[]>([false, false, false]);
  const [found, setFound] = useState(0);
  const [hiding, setHiding] = useState(true);

  useEffect(() => {
    setOpen([false, false, false]);
    setHiding(true);
    speak('Shh, I am hiding!', round.hider.id);
    later(1500, () => setHiding(false));
  }, [round, speak, later]);

  const tap = (i: number) => {
    if (hiding || open[i]) return;
    setOpen((o) => o.map((x, k) => x || k === i));
    if (i === round.spot) {
      play('c2', 0.6);
      speak(round.hider.here, round.hider.id);
      setFound((f) => f + 1);
      later(2600, () => setRound((r) => ({ n: r.n + 1, hider: pick(HIDERS.filter((h) => h.id !== r.hider.id)), spot: Math.floor(Math.random() * 3), cover: (r.cover + 1) % COVERS.length })));
    } else {
      play('tock', 0.6);
      play('e', 0.4);
    }
  };

  return (
    <Screen onBack={onBack} bg="#E4F8D8">
      <View style={styles.wrap}>
        <View style={styles.top}>
          {hiding ? <Buddy id={round.hider.id} size={130} talking={who === round.hider.id} /> : <Text style={styles.ask}>👀</Text>}
        </View>
        <View style={styles.row}>
          {[0, 1, 2].map((i) => (
            <Spot
              key={`${round.n}-${i}`}
              open={open[i]}
              cover={COVERS[round.cover]}
              onPress={() => tap(i)}
              inside={i === round.spot ? <Buddy id={round.hider.id} size={110} talking={who === round.hider.id} still /> : <Text style={{ fontSize: 60 }}>{SURPRISE[(round.n + i) % SURPRISE.length]}</Text>}
            />
          ))}
        </View>
      </View>
      <Burst k={found} />
    </Screen>
  );
}

function Spot({ open, cover, inside, onPress }: { open: boolean; cover: string; inside: React.ReactNode; onPress: () => void }) {
  const up = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (open) Animated.spring(up, { toValue: 1, friction: 4, useNativeDriver: ND }).start();
  }, [open, up]);
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.delay(1200 + Math.random() * 1500),
        Animated.timing(shake, { toValue: 1, duration: 90, useNativeDriver: ND }),
        Animated.timing(shake, { toValue: -1, duration: 90, useNativeDriver: ND }),
        Animated.timing(shake, { toValue: 0, duration: 90, useNativeDriver: ND }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [shake]);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Look here" onPress={onPress} style={styles.spot}>
      <Animated.View
        style={[
          styles.inside,
          { opacity: up, transform: [{ translateY: up.interpolate({ inputRange: [0, 1], outputRange: [60, -70] }) }, { scale: up.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] },
        ]}
      >
        {inside}
      </Animated.View>
      <Animated.Text style={[styles.cover, { transform: [{ rotate: shake.interpolate({ inputRange: [-1, 1], outputRange: ['-6deg', '6deg'] }) }] }]}>{cover}</Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', gap: 30 },
  top: { height: 180, alignItems: 'center', justifyContent: 'flex-end' },
  ask: { fontSize: 80 },
  row: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-end', paddingTop: 90 },
  spot: { width: 110, height: 130, alignItems: 'center', justifyContent: 'flex-end' },
  inside: { position: 'absolute', bottom: 10, alignItems: 'center' },
  cover: { fontSize: 100, color: B.ink },
});
