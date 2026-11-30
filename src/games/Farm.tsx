import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { B, ND } from '../theme';
import { Burst, PopIn, Screen, pick, shuffle, useLater, useTalk, useWiggle } from '../ui';
import { Buddy } from '../zk/characters';

/** Every animal and sound, spoken by Zoomi ("The cow says moo!"). */
const ANIMALS: { name: string; emoji: string; sound: string }[] = [
  { name: 'cow', emoji: '🐮', sound: 'moo' }, { name: 'sheep', emoji: '🐑', sound: 'baa' }, { name: 'duck', emoji: '🦆', sound: 'quack' },
  { name: 'dog', emoji: '🐶', sound: 'woof' }, { name: 'cat', emoji: '🐱', sound: 'meow' }, { name: 'pig', emoji: '🐷', sound: 'oink' },
  { name: 'horse', emoji: '🐴', sound: 'neigh' }, { name: 'chicken', emoji: '🐔', sound: 'cluck cluck' }, { name: 'frog', emoji: '🐸', sound: 'ribbit' },
  { name: 'lion', emoji: '🦁', sound: 'roar' }, { name: 'owl', emoji: '🦉', sound: 'hoot' }, { name: 'bee', emoji: '🐝', sound: 'buzz' },
];
type Animal = (typeof ANIMALS)[number];
const says = (a: Animal) => `The ${a.name} says ${a.sound}!`;

/** Animal Friends: tap an animal to hear it; "Who says?" asks the child to find the animal that makes a sound. */
export function Farm({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<'tap' | 'who'>('tap');
  const { who, speak } = useTalk();
  return (
    <Screen onBack={onBack} bg="#EAF8DC">
      <View style={styles.modes}>
        {(['tap', 'who'] as const).map((m) => (
          <Pressable key={m} accessibilityRole="button" onPress={() => setMode(m)} style={[styles.mode, mode === m && styles.modeOn]}>
            <Text style={[styles.modeText, mode === m && { color: '#fff' }]}>{m === 'tap' ? '🐮 Animals' : '👂 Who says?'}</Text>
          </Pressable>
        ))}
      </View>
      {mode === 'tap' ? <TapAll speak={speak} /> : <WhoSays speak={speak} talking={who === 'zoomi'} />}
    </Screen>
  );
}

function Hop({ children, go }: { children: React.ReactNode; go: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!go) return;
    v.setValue(0);
    Animated.sequence([Animated.timing(v, { toValue: 1, duration: 140, useNativeDriver: ND }), Animated.spring(v, { toValue: 0, friction: 3, useNativeDriver: ND })]).start();
  }, [go, v]);
  return <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -26] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }] }}>{children}</Animated.View>;
}

function TapAll({ speak }: { speak: (t: string, id: 'zoomi') => void }) {
  const [hops, setHops] = useState<Record<string, number>>({});
  return (
    <ScrollView contentContainerStyle={styles.grid}>
      {ANIMALS.map((a) => (
        <Pressable
          key={a.name}
          accessibilityRole="button"
          accessibilityLabel={a.name}
          onPress={() => {
            speak(says(a), 'zoomi');
            play('pop', 0.3);
            setHops((h) => ({ ...h, [a.name]: (h[a.name] ?? 0) + 1 }));
          }}
          style={styles.cell}
        >
          <Hop go={hops[a.name] ?? 0}>
            <Text style={styles.emoji}>{a.emoji}</Text>
          </Hop>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function WhoSays({ speak, talking }: { speak: (t: string, id: 'zoomi') => void; talking: boolean }) {
  const later = useLater();
  const [round, setRound] = useState(() => make());
  const [won, setWon] = useState(0);
  const [found, setFound] = useState(false);
  const wiggle = useWiggle();
  const [wrong, setWrong] = useState<string | null>(null);
  useEffect(() => {
    setFound(false);
    const t = setTimeout(() => speak(`Who says ${round.answer.sound}?`, 'zoomi'), 400);
    return () => clearTimeout(t);
  }, [round, speak]);
  const tap = (a: Animal) => {
    if (found) return;
    if (a.name === round.answer.name) {
      setFound(true);
      play('c2', 0.6);
      speak(`Yes! ${says(a)}`, 'zoomi');
      setWon((w) => w + 1);
      later(2600, () => setRound(make(round.answer.name)));
    } else {
      setWrong(a.name);
      wiggle.go();
      speak(says(a), 'zoomi');
      later(1900, () => speak(`Who says ${round.answer.sound}?`, 'zoomi'));
    }
  };
  return (
    <View style={styles.who}>
      <Buddy id="zoomi" size={110} talking={talking} onPress={() => speak(`Who says ${round.answer.sound}?`, 'zoomi')} />
      <View style={styles.choices}>
        {round.choices.map((a) => (
          <PopIn key={`${won}-${a.name}`} k={`${won}-${a.name}`} style={wrong === a.name ? wiggle.style : undefined}>
            <Pressable accessibilityRole="button" accessibilityLabel={a.name} onPress={() => tap(a)} style={[styles.choice, found && a.name === round.answer.name && styles.choiceOn]}>
              <Text style={{ fontSize: 76 }}>{a.emoji}</Text>
            </Pressable>
          </PopIn>
        ))}
      </View>
      <Burst k={won} />
    </View>
  );
}

function make(last?: string) {
  const answer = pick(ANIMALS.filter((a) => a.name !== last));
  return { answer, choices: shuffle([answer, ...shuffle(ANIMALS.filter((a) => a.name !== answer.name)).slice(0, 2)]) };
}

const styles = StyleSheet.create({
  modes: { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingTop: 16, paddingBottom: 6, paddingLeft: 50 },
  mode: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 24, backgroundColor: '#fff' },
  modeOn: { backgroundColor: B.ink },
  modeText: { fontSize: 18, fontWeight: '800', color: B.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, padding: 14, paddingBottom: 40 },
  cell: { width: 104, height: 104, borderRadius: 30, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 62 },
  who: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 30 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  choice: { width: 112, height: 112, borderRadius: 30, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'transparent' },
  choiceOn: { borderColor: B.sun },
});
