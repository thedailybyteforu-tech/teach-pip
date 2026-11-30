import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, useStore } from './src/store';
import { hush, say, setVoiceEnabled } from './src/lib/voice';
import { setSfxEnabled } from './src/lib/sfx';
import { B, TILES } from './src/theme';
import { Buddy, type BuddyId } from './src/zk/characters';
import { Friends } from './src/games/Friends';
import { Bubbles } from './src/games/Bubbles';
import { Peekaboo } from './src/games/Peekaboo';
import { Feed } from './src/games/Feed';
import { ABCGame } from './src/games/ABC';
import { Count } from './src/games/Count';
import { Music } from './src/games/Music';
import { Bath } from './src/games/Bath';
import { SinkFloat } from './src/games/SinkFloat';
import { Garden } from './src/games/Garden';
import { PaintMix } from './src/games/Paint';
import { Bedtime } from './src/games/Bedtime';
import { Shows } from './src/games/Shows';
import { ColourFind } from './src/games/ColourFind';
import { Shapes } from './src/games/Shapes';
import { BigSmall } from './src/games/BigSmall';
import { Farm } from './src/games/Farm';
import { Memory } from './src/games/Memory';
import { Puzzle } from './src/games/Puzzle';
import { DressUp } from './src/games/DressUp';
import { Vehicles } from './src/games/Vehicles';

type Section = 'Watch' | 'Play' | 'Learn' | 'Calm';
type Game = { id: string; title: string; icon: string; host: BuddyId; age: string; learn: string; section: Section; C: React.ComponentType<{ onBack: () => void }> };

export const GAMES: Game[] = [
  { id: 'shows', section: 'Watch', title: 'Shows', icon: '📺', host: 'zoomi', age: '1½+', learn: 'Listening, new words, characters who take turns and share', C: Shows },
  { id: 'bubbles', section: 'Play', title: 'Bubble Pop', icon: '🫧', host: 'bloop', age: '1½+', learn: 'Cause and effect, hand–eye skills', C: Bubbles },
  { id: 'friends', section: 'Play', title: 'Hello Friends', icon: '👋', host: 'pinky', age: '1½+', learn: 'Sounds, names, careful listening ("Who says that?")', C: Friends },
  { id: 'peekaboo', section: 'Play', title: 'Peekaboo', icon: '🙈', host: 'rio', age: '1½+', learn: 'Object permanence and memory', C: Peekaboo },
  { id: 'music', section: 'Play', title: 'Rainbow Band', icon: '🎵', host: 'bobble', age: '1½+', learn: 'Rhythm, high and low notes', C: Music },
  { id: 'vehicles', section: 'Play', title: 'Beep Beep', icon: '🚗', host: 'rio', age: '1½+', learn: 'Vehicle names and sounds', C: Vehicles },
  { id: 'bath', section: 'Play', title: 'Bath Time', icon: '🛁', host: 'pinky', age: '2+', learn: 'Finger control, everyday routines', C: Bath },
  { id: 'dress', section: 'Play', title: 'Dress Up', icon: '🎀', host: 'pinky', age: '2+', learn: 'Clothes words, making choices', C: DressUp },
  { id: 'feed', section: 'Play', title: 'Snack Time', icon: '🍎', host: 'grumbo', age: '2+', learn: 'Food words, listening and matching', C: Feed },
  { id: 'farm', section: 'Learn', title: 'Animal Friends', icon: '🐮', host: 'zoomi', age: '1½+', learn: 'Animal names and sounds, listening', C: Farm },
  { id: 'colours', section: 'Learn', title: 'Colour Finder', icon: '🎈', host: 'mona', age: '2+', learn: 'Naming and finding 8 colours', C: ColourFind },
  { id: 'shapes', section: 'Learn', title: 'Shape Sorter', icon: '🔺', host: 'roarbow', age: '2+', learn: 'Six shapes and matching', C: Shapes },
  { id: 'bigsmall', section: 'Learn', title: 'Big & Small', icon: '🐘', host: 'zoomi', age: '2+', learn: 'Comparing sizes, first opposites', C: BigSmall },
  { id: 'count', section: 'Learn', title: 'Count With Me', icon: '🔢', host: 'nibbles', age: '2+', learn: 'Counting one-to-one, numbers 1–10', C: Count },
  { id: 'memory', section: 'Learn', title: 'Memory Match', icon: '🃏', host: 'kiki', age: '2½+', learn: 'Memory and concentration', C: Memory },
  { id: 'puzzle', section: 'Learn', title: 'Puzzles', icon: '🧩', host: 'roarbow', age: '2½+', learn: 'Spatial thinking, part and whole', C: Puzzle },
  { id: 'paint', section: 'Learn', title: 'Colour Mix', icon: '🎨', host: 'mona', age: '2½+', learn: 'Colour names and mixing', C: PaintMix },
  { id: 'abc', section: 'Learn', title: 'ABC', icon: '🔤', host: 'mona', age: '2½+', learn: 'Letter names and first sounds', C: ABCGame },
  { id: 'garden', section: 'Learn', title: 'Little Garden', icon: '🌱', host: 'brocco', age: '2½+', learn: 'What plants need: water and sunshine', C: Garden },
  { id: 'splash', section: 'Learn', title: 'Sink or Float', icon: '💦', host: 'kiki', age: '3+', learn: 'First science: heavy, light, sink, float', C: SinkFloat },
  { id: 'bedtime', section: 'Calm', title: 'Sleepy Time', icon: '🌙', host: 'snoozle', age: '1½+', learn: 'Calming down, a gentle bedtime routine', C: Bedtime },
];

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'Watch', label: '📺 Watch' },
  { id: 'Play', label: '🧸 Play' },
  { id: 'Learn', label: '🌟 Learn' },
  { id: 'Calm', label: '🌙 Calm' },
];

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function Root() {
  const { data, played } = useStore();
  const [route, setRoute] = useState<string>('home');
  const [gate, setGate] = useState(false);
  const [rest, setRest] = useState(false);
  const started = useRef(Date.now());

  useEffect(() => {
    setVoiceEnabled(data.settings.sound);
    setSfxEnabled(data.settings.sound);
  }, [data.settings.sound]);

  // Gentle play limit: after the chosen minutes, Snoozle says it's time for a rest.
  useEffect(() => {
    started.current = Date.now();
    if (!data.settings.limit) return;
    const t = setInterval(() => {
      if (Date.now() - started.current > data.settings.limit * 60000) {
        hush();
        setRest(true);
      }
    }, 10000);
    return () => clearInterval(t);
  }, [data.settings.limit]);

  const open = (g: Game) => {
    played(g.id);
    setRoute(g.id);
  };
  const game = GAMES.find((g) => g.id === route);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      {rest ? (
        <Rest
          onWake={() => {
            started.current = Date.now();
            setRest(false);
            setRoute('home');
          }}
        />
      ) : route === 'parents' ? (
        <Parents onBack={() => setRoute('home')} />
      ) : game ? (
        <game.C onBack={() => setRoute('home')} />
      ) : (
        <Home onOpen={open} onParents={() => setGate(true)} />
      )}
      {gate && (
        <Gate
          onPass={() => {
            setGate(false);
            setRoute('parents');
          }}
          onClose={() => setGate(false)}
        />
      )}
    </SafeAreaView>
  );
}

function Home({ onOpen, onParents }: { onOpen: (g: Game) => void; onParents: () => void }) {
  const [hi, setHi] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      say("Hi friend! Let's play!", 'zoomi');
      setHi(true);
      setTimeout(() => setHi(false), 1800);
    }, 600);
    return () => clearTimeout(t);
  }, []);
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.top}>
        <Buddy id="zoomi" size={74} talking={hi} onPress={() => say("Hi friend! Let's play!", 'zoomi')} />
        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>ZoomikoKids</Text>
          <Text style={styles.brandBaby}>Baby</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="For grown-ups" onPress={onParents} style={styles.parents}>
          <Text style={styles.parentsText}>👪</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {SECTIONS.map((sec) => (
          <View key={sec.id} style={styles.section}>
            <Text style={styles.sectionTitle}>{sec.label}</Text>
            <View style={styles.grid}>
              {GAMES.filter((g) => g.section === sec.id).map((g) => (
                <Tile key={g.id} g={g} tint={TILES[GAMES.indexOf(g) % TILES.length]} onPress={() => onOpen(g)} />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function Tile({ g, tint, onPress }: { g: Game; tint: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={g.title} onPress={onPress} style={({ pressed }) => [styles.tile, { backgroundColor: tint }, pressed && { transform: [{ scale: 0.95 }] }]}>
      <Text style={styles.tileIcon}>{g.icon}</Text>
      <Buddy id={g.host} size={84} still />
      <Text style={styles.tileText}>{g.title}</Text>
    </Pressable>
  );
}

/** Grown-ups' door: hold the button for three seconds (too long for a toddler's tap). */
function Gate({ onPass, onClose }: { onPass: () => void; onClose: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  const anim = useRef<Animated.CompositeAnimation | null>(null);
  const start = () => {
    anim.current = Animated.timing(v, { toValue: 1, duration: 3000, useNativeDriver: false });
    anim.current.start(({ finished }) => finished && onPass());
  };
  const stop = () => {
    anim.current?.stop();
    Animated.timing(v, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  };
  return (
    <View style={styles.gateBg}>
      <View style={styles.gate}>
        <Text style={styles.gateTitle}>For grown-ups</Text>
        <Text style={styles.gateSub}>Press and hold the button for 3 seconds.</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Hold for three seconds" onPressIn={start} onPressOut={stop} style={styles.hold}>
          <Animated.View style={[styles.holdFill, { width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
          <Text style={styles.holdText}>Hold</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onClose} style={{ padding: 12 }}>
          <Text style={styles.gateSub}>Cancel</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Rest({ onWake }: { onWake: () => void }) {
  const [gate, setGate] = useState(false);
  useEffect(() => {
    say('A big yawn: Ahhh, hummm.', 'snoozle');
    const t = setTimeout(() => say('Night night, slow.', 'snoozle'), 3500);
    return () => clearTimeout(t);
  }, []);
  return (
    <View style={styles.rest}>
      <Text style={{ fontSize: 60 }}>🌙</Text>
      <Buddy id="snoozle" size={190} />
      <Text style={styles.restText}>Time for a rest!</Text>
      <Text style={styles.restSub}>Play time is over for now.</Text>
      <Pressable accessibilityRole="button" onPress={() => setGate(true)} style={styles.restBtn}>
        <Text style={styles.restBtnText}>👪 Grown-ups</Text>
      </Pressable>
      {gate && <Gate onPass={onWake} onClose={() => setGate(false)} />}
    </View>
  );
}

const LIMITS = [0, 10, 15, 20, 30];

function Parents({ onBack }: { onBack: () => void }) {
  const { data, setSettings } = useStore();
  const total = Object.values(data.plays).reduce((a, b) => a + b, 0);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#fff' }} contentContainerStyle={styles.pWrap}>
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.pBack}>
        <Text style={styles.pBackText}>← Back to the games</Text>
      </Pressable>
      <Text style={styles.pTitle}>For grown-ups</Text>
      <Text style={styles.pText}>
        ZoomikoKids Baby is made for children from 18 months to 4 years. Every game is short, has no way to fail and is spoken by the ZoomikoKids characters in their own voices, so
        children who can't read yet can still play alone.
      </Text>

      <Text style={styles.pHead}>Play time</Text>
      <Text style={styles.pText}>After this many minutes, Snoozle says it's rest time and the games close until a grown-up opens them.</Text>
      <View style={styles.pRow}>
        {LIMITS.map((m) => (
          <Pressable key={m} accessibilityRole="button" onPress={() => setSettings({ limit: m })} style={[styles.pChip, data.settings.limit === m && styles.pChipOn]}>
            <Text style={[styles.pChipText, data.settings.limit === m && { color: '#fff' }]}>{m ? `${m} min` : 'No limit'}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.pHead}>Sound</Text>
      <View style={styles.pRow}>
        {[true, false].map((on) => (
          <Pressable key={String(on)} accessibilityRole="button" onPress={() => setSettings({ sound: on })} style={[styles.pChip, data.settings.sound === on && styles.pChipOn]}>
            <Text style={[styles.pChipText, data.settings.sound === on && { color: '#fff' }]}>{on ? '🔈 On' : '🔇 Off'}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.pHead}>So far</Text>
      <Text style={styles.pText}>
        Played on {data.days.length} {data.days.length === 1 ? 'day' : 'days'}, {total} {total === 1 ? 'game' : 'games'} opened.
      </Text>

      <Text style={styles.pHead}>What each game helps with</Text>
      {GAMES.map((g) => (
        <View key={g.id} style={styles.pGame}>
          <Text style={styles.pGameIcon}>{g.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.pGameTitle}>
              {g.title} <Text style={styles.pAge}>· ages {g.age}</Text>
            </Text>
            <Text style={styles.pText}>{g.learn}</Text>
          </View>
          <Text style={styles.pCount}>{data.plays[g.id] ?? 0}×</Text>
        </View>
      ))}

      <Text style={styles.pHead}>Our promise</Text>
      <Text style={styles.pText}>No ads. No links out of the app. No chat. Nothing to buy inside the games. Nothing your child does leaves this device.</Text>
      <Text style={styles.pHead}>Play together</Text>
      <Text style={styles.pText}>
        Little ones learn most when a grown-up joins in. Say the words with the characters, point at things on the screen, and ask "Where's Pinky?" or "What colour is that?"
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: B.bg },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 8 },
  brand: { fontSize: 26, fontWeight: '900', color: B.ink },
  brandBaby: { fontSize: 20, fontWeight: '900', color: '#FF7BAC', marginTop: -4 },
  parents: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  parentsText: { fontSize: 24 },
  scroll: { paddingBottom: 40 },
  section: { maxWidth: 680, width: '100%', alignSelf: 'center', paddingHorizontal: 14, paddingTop: 10 },
  sectionTitle: { fontSize: 20, fontWeight: '900', color: B.ink, marginBottom: 8, marginLeft: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  tile: { width: 158, height: 172, borderRadius: 32, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 10 },
  tileIcon: { position: 'absolute', top: 8, right: 12, fontSize: 30 },
  tileText: { fontSize: 17, fontWeight: '900', color: B.ink, marginTop: 2 },
  gateBg: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(40,30,70,0.55)', alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  gate: { backgroundColor: '#fff', borderRadius: 28, padding: 24, width: 310, alignItems: 'center', gap: 10 },
  gateTitle: { fontSize: 22, fontWeight: '900', color: B.ink },
  gateSub: { fontSize: 15, color: B.sub, textAlign: 'center' },
  hold: { width: 220, height: 64, borderRadius: 32, backgroundColor: '#EEE8FF', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  holdFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#B197FC' },
  holdText: { fontSize: 20, fontWeight: '900', color: B.ink },
  rest: { flex: 1, backgroundColor: '#2B2D6E', alignItems: 'center', justifyContent: 'center', gap: 10 },
  restText: { fontSize: 30, fontWeight: '900', color: '#fff' },
  restSub: { fontSize: 16, color: '#C9C3F5' },
  restBtn: { marginTop: 30, backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 20 },
  restBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  pWrap: { padding: 20, paddingBottom: 60, maxWidth: 640, alignSelf: 'center', width: '100%' },
  pBack: { paddingVertical: 10 },
  pBackText: { fontSize: 16, fontWeight: '800', color: '#7048E8' },
  pTitle: { fontSize: 28, fontWeight: '900', color: B.ink, marginVertical: 8 },
  pHead: { fontSize: 18, fontWeight: '900', color: B.ink, marginTop: 22, marginBottom: 6 },
  pText: { fontSize: 15, color: '#4A4166', lineHeight: 21 },
  pRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  pChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, backgroundColor: '#F1ECFF' },
  pChipOn: { backgroundColor: '#7048E8' },
  pChipText: { fontWeight: '800', color: B.ink },
  pGame: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1ECFF' },
  pGameIcon: { fontSize: 28 },
  pGameTitle: { fontSize: 16, fontWeight: '800', color: B.ink },
  pAge: { fontWeight: '600', color: B.sub },
  pCount: { fontWeight: '800', color: B.sub },
});
