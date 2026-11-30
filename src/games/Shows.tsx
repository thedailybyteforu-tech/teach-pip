import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { hush, say } from '../lib/voice';
import { play, type Sfx } from '../lib/sfx';
import { B, ND } from '../theme';
import { Screen } from '../ui';
import { Buddy, type BuddyId } from '../zk/characters';

/** One beat of a show: who speaks (in their recorded voice), and what appears. */
interface Beat {
  who: BuddyId;
  line: string;
  /** Pictures that pop in during this beat. */
  props?: string;
  note?: Sfx;
}
interface Show {
  id: string;
  title: string;
  icon: string;
  bg: string;
  beats: Beat[];
}

const SHOWS: Show[] = [
  {
    id: 'party',
    title: 'Party Time',
    icon: '🎈',
    bg: '#FFE3EC',
    beats: [
      { who: 'zoomi', line: "Hi friend! Let's play!" },
      { who: 'zoomi', line: "Let's have a party!", props: '🎈🎈🎈', note: 'c2' },
      { who: 'roarbow', line: 'Roarbow is here!' },
      { who: 'roarbow', line: 'Roar! I am brave and kind!' },
      { who: 'pinky', line: 'Pinky is here!' },
      { who: 'pinky', line: 'Oink oink! Hello!', props: '🎉' },
      { who: 'bloop', line: 'Can I play too?' },
      { who: 'zoomi', line: 'Will you be my friend?' },
      { who: 'bloop', line: 'BLOOP!', props: '💙', note: 'g' },
      { who: 'peely', line: 'Peel out! Time to dance!', props: '🎵🎶', note: 'e' },
      { who: 'puddle', line: 'Waddle waddle! Copy me!' },
      { who: 'zoomi', line: 'I feel happy today!', props: '🌈', note: 'c2' },
    ],
  },
  {
    id: 'snack',
    title: 'Snack Time',
    icon: '🍌',
    bg: '#FFF3D6',
    beats: [
      { who: 'grumbo', line: 'Hmph! Is it snack time?' },
      { who: 'peely', line: 'Welcome to my kitchen!', props: '🍳' },
      { who: 'peely', line: 'What shall we make?' },
      { who: 'nibbles', line: 'Nibbles is here!' },
      { who: 'nibbles', line: 'Squeak! Nibble nibble!', props: '🧀' },
      { who: 'peely', line: 'In goes the banana!', props: '🍌', note: 'e' },
      { who: 'peely', line: 'In goes the strawberry!', props: '🍓', note: 'g' },
      { who: 'peely', line: 'Time to blend!', props: '🌀' },
      { who: 'peely', line: 'Your smoothie is ready!', props: '🥤', note: 'c2' },
      { who: 'grumbo', line: 'Nom nom nom!' },
      { who: 'grumbo', line: 'More banana, please!', props: '🍌' },
      { who: 'grumbo', line: 'Ha ha ha!' },
      { who: 'peely', line: 'Yum!', props: '😋', note: 'c2' },
    ],
  },
  {
    id: 'fort',
    title: 'Hide and Find',
    icon: '🏰',
    bg: '#E3F5DC',
    beats: [
      { who: 'kiki', line: "Kee-kee! Let's build a fort!", props: '📦📦' },
      { who: 'brocco', line: "Let's build a fort!", props: '🏰', note: 'g' },
      { who: 'rio', line: 'Rio is here!' },
      { who: 'rio', line: 'Tweet tweet! Look at my rainbow!', props: '🌈', note: 'c2' },
      { who: 'mona', line: 'Picture pose!', props: '📸' },
      { who: 'kiki', line: 'Shh, I am hiding!', props: '🙈' },
      { who: 'brocco', line: 'Shh, I am hiding!', props: '🌳' },
      { who: 'rio', line: 'Ready, set, go!', note: 'e' },
      { who: 'kiki', line: 'Ooh, surprise!', props: '🎁' },
      { who: 'brocco', line: 'Brocco is here!' },
      { who: 'kiki', line: 'I feel happy today!', props: '💛', note: 'c2' },
    ],
  },
  {
    id: 'sleepy',
    title: 'Sleepy Song',
    icon: '🌙',
    bg: '#2B2D6E',
    beats: [
      { who: 'bobble', line: 'La la la!', note: 'e' },
      { who: 'bobble', line: 'La la la, up to the sky!', props: '⭐', note: 'g' },
      { who: 'snoozle', line: 'Snoozle is sleepy, eyes so low.', props: '🌙' },
      { who: 'fuzzle', line: 'Wiggly, wiggly!' },
      { who: 'snoozle', line: 'A big yawn: Ahhh, hummm.', note: 'd' },
      { who: 'bobble', line: 'La la la!', props: '✨', note: 'c' },
      { who: 'snoozle', line: 'Night night, slow.', props: '💤' },
    ],
  },
];

/** Shows: short cartoons that play by themselves, with every line in the characters' own voices. */
export function Shows({ onBack }: { onBack: () => void }) {
  const [show, setShow] = useState<Show | null>(null);
  return (
    <Screen onBack={show ? () => setShow(null) : onBack} bg={show ? show.bg : '#F3EDFF'}>
      {show ? (
        <Player key={show.id} show={show} onNext={() => setShow(SHOWS[(SHOWS.indexOf(show) + 1) % SHOWS.length])} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {SHOWS.map((s) => (
            <Pressable key={s.id} accessibilityRole="button" accessibilityLabel={s.title} onPress={() => setShow(s)} style={[styles.card, { backgroundColor: s.bg }]}>
              <Text style={{ fontSize: 60 }}>{s.icon}</Text>
              <Text style={[styles.cardText, s.id === 'sleepy' && { color: '#fff' }]}>▶ {s.title}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </Screen>
  );
}

function Player({ show, onNext }: { show: Show; onNext: () => void }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [props, setProps] = useState<string[]>([]);
  const cast = Array.from(new Set(show.beats.map((b) => b.who)));
  const beat = show.beats[Math.min(i, show.beats.length - 1)];
  const done = i >= show.beats.length;

  useEffect(() => {
    if (paused || done) return;
    say(beat.line, beat.who);
    if (beat.note) play(beat.note, 0.4);
    if (beat.props) setProps((p) => [...p.slice(-6), beat.props as string]);
    const t = setTimeout(() => setI((x) => x + 1), 1200 + beat.line.length * 75);
    return () => clearTimeout(t);
  }, [i, paused, done, beat]);
  useEffect(() => () => hush(), []);

  const dark = show.id === 'sleepy';
  return (
    <View style={styles.stage}>
      <View style={styles.props}>
        {props.map((p, k) => (
          <Text key={k} style={styles.prop}>
            {p}
          </Text>
        ))}
      </View>
      <View style={styles.cast}>
        {cast.map((id) => (
          <Actor key={id} id={id} on={!done && !paused && beat.who === id} />
        ))}
      </View>
      <View style={styles.controls}>
        {done ? (
          <>
            <Pressable accessibilityRole="button" accessibilityLabel="Watch again" onPress={() => { setProps([]); setI(0); }} style={styles.ctl}>
              <Text style={styles.ctlText}>🔁</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Next show" onPress={onNext} style={styles.ctl}>
              <Text style={styles.ctlText}>⏭️</Text>
            </Pressable>
          </>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={paused ? 'Play' : 'Pause'} onPress={() => { if (!paused) hush(); setPaused(!paused); }} style={styles.ctl}>
            <Text style={styles.ctlText}>{paused ? '▶️' : '⏸️'}</Text>
          </Pressable>
        )}
      </View>
      <View style={[styles.progress, dark && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
        <View style={[styles.bar, { width: `${(Math.min(i, show.beats.length) / show.beats.length) * 100}%` }]} />
      </View>
    </View>
  );
}

/** A character on stage: steps forward and grows while it's their line. */
function Actor({ id, on }: { id: BuddyId; on: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: on ? 1 : 0, friction: 5, useNativeDriver: ND }).start();
  }, [on, v]);
  return (
    <Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.25] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -24] }) }], zIndex: on ? 2 : 1 }}>
      <Buddy id={id} size={96} talking={on} still={!on} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 18, paddingTop: 80, gap: 14 },
  card: { borderRadius: 30, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16 },
  cardText: { fontSize: 24, fontWeight: '900', color: B.ink },
  stage: { flex: 1, justifyContent: 'flex-end', paddingBottom: 24 },
  props: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: 6, paddingTop: 70, paddingHorizontal: 20 },
  prop: { fontSize: 50 },
  cast: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: 4, paddingHorizontal: 6, minHeight: 170 },
  controls: { flexDirection: 'row', justifyContent: 'center', gap: 20, paddingTop: 16 },
  ctl: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  ctlText: { fontSize: 32 },
  progress: { height: 8, marginHorizontal: 30, marginTop: 14, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.08)', overflow: 'hidden' },
  bar: { height: 8, backgroundColor: B.sun },
});
