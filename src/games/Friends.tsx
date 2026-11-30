import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { B, TILES } from '../theme';
import { Burst, PopIn, Screen, pick, shuffle, useLater, useTalk, useWiggle } from '../ui';
import { Buddy, CAST, type BuddyId } from '../zk/characters';

const ALL = Object.keys(CAST) as BuddyId[];
/** "Name is here!" was recorded for these friends. */
const HERE: Partial<Record<BuddyId, string>> = {
  roarbow: 'Roarbow is here!', mona: 'Mona is here!', kiki: 'Kiki is here!', puddle: 'Puddle is here!',
  grumbo: 'Grumbo is here!', bloop: 'Bloop is here!', nibbles: 'Nibbles is here!', pinky: 'Pinky is here!',
  rio: 'Rio is here!', brocco: 'Brocco is here!', peely: 'Peely is here!', zoomi: "It's me, Zoomi!",
};

/** Hello Friends: tap a friend to hear their voice. "Who says?" plays a voice to find. */
export function Friends({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<'hello' | 'who'>('hello');
  const { who, speak } = useTalk();
  return (
    <Screen onBack={onBack} bg="#FFF0F6">
      <View style={styles.modes}>
        {(['hello', 'who'] as const).map((m) => (
          <Pressable key={m} accessibilityRole="button" onPress={() => setMode(m)} style={[styles.mode, mode === m && styles.modeOn]}>
            <Text style={[styles.modeText, mode === m && { color: '#fff' }]}>{m === 'hello' ? '👋 Hello' : '👂 Who says?'}</Text>
          </Pressable>
        ))}
      </View>
      {mode === 'hello' ? (
        <ScrollView contentContainerStyle={styles.grid}>
          {ALL.map((id, i) => (
            <View key={id} style={[styles.cell, { backgroundColor: TILES[i % TILES.length] }]}>
              <Buddy id={id} size={92} talking={who === id} onPress={() => speak(CAST[id].line, id)} />
            </View>
          ))}
        </ScrollView>
      ) : (
        <WhoSays speak={speak} who={who} />
      )}
    </Screen>
  );
}

function WhoSays({ speak, who }: { speak: (t: string, id: BuddyId) => void; who: BuddyId | null }) {
  const later = useLater();
  const [round, setRound] = useState(() => newRound());
  const [won, setWon] = useState(0);
  const [found, setFound] = useState(false);
  const wiggle = useWiggle();
  const [wrong, setWrong] = useState<BuddyId | null>(null);

  useEffect(() => {
    const t = setTimeout(() => speak(CAST[round.answer].line, round.answer), 500);
    return () => clearTimeout(t);
  }, [round, speak]);

  const tap = (id: BuddyId) => {
    if (found) return;
    if (id === round.answer) {
      setFound(true);
      setWon((w) => w + 1);
      play('c2', 0.6);
      speak(HERE[id] ?? CAST[id].line, id);
      later(2200, () => {
        setFound(false);
        setRound(newRound(round.answer));
      });
    } else {
      setWrong(id);
      wiggle.go();
      speak(CAST[id].line, id);
    }
  };

  return (
    <View style={styles.who}>
      <Pressable accessibilityRole="button" accessibilityLabel="Hear it again" onPress={() => speak(CAST[round.answer].line, round.answer)} style={styles.ear}>
        <Text style={{ fontSize: 54 }}>👂</Text>
        <Text style={styles.earText}>Who says that?</Text>
      </Pressable>
      <View style={styles.choices}>
        {round.choices.map((id) => (
          <PopIn key={`${round.answer}-${id}`} k={`${round.answer}-${id}`} style={wrong === id ? wiggle.style : undefined}>
            <View style={[styles.choice, found && id === round.answer && styles.choiceOn]}>
              <Buddy id={id} size={104} talking={who === id} onPress={() => tap(id)} />
            </View>
          </PopIn>
        ))}
      </View>
      <Burst k={won} />
    </View>
  );
}

function newRound(last?: BuddyId) {
  const answer = pick(ALL.filter((x) => x !== last));
  const choices = shuffle([answer, ...shuffle(ALL.filter((x) => x !== answer)).slice(0, 2)]);
  return { answer, choices };
}

const styles = StyleSheet.create({
  modes: { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingTop: 16, paddingBottom: 6, paddingLeft: 50 },
  mode: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 24, backgroundColor: '#fff' },
  modeOn: { backgroundColor: B.ink },
  modeText: { fontSize: 18, fontWeight: '800', color: B.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, padding: 14, paddingBottom: 40 },
  cell: { width: 118, height: 140, borderRadius: 28, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 8 },
  who: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  ear: { alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 30 },
  earText: { fontSize: 20, fontWeight: '800', color: B.ink },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  choice: { width: 128, height: 156, borderRadius: 30, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 8, borderWidth: 4, borderColor: 'transparent' },
  choiceOn: { borderColor: B.sun },
});
