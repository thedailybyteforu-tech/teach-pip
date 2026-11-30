import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { play } from '../lib/sfx';
import { B } from '../theme';
import { Burst, PopIn, Screen, useTalk } from '../ui';
import { Buddy } from '../zk/characters';

/** What the plant looks like and what Brocco says (recorded) as it grows. */
const STAGES: { pic: string; size: number; line: string }[] = [
  { pic: '🟤', size: 34, line: "Here's a tiny seed!" },
  { pic: '🌱', size: 60, line: 'It sprouted!' },
  { pic: '🌿', size: 86, line: 'Look, a little shoot!' },
  { pic: '🪴', size: 110, line: 'More leaves!' },
  { pic: '🌻', size: 150, line: 'A sunflower! So big!' },
];

/** Little Garden with Brocco: each time the plant gets water and sunshine, it grows. */
export function Garden({ onBack }: { onBack: () => void }) {
  const [stage, setStage] = useState(0);
  const [water, setWater] = useState(false);
  const [sun, setSun] = useState(false);
  const [rain, setRain] = useState(0);
  const [shine, setShine] = useState(0);
  const [grown, setGrown] = useState(0);
  const { who, speak } = useTalk();

  useEffect(() => {
    speak(STAGES[stage].line, 'brocco');
    if (stage) play(stage === 4 ? 'c2' : 'g', 0.5);
    if (stage === 4) setGrown((g) => g + 1);
  }, [stage, speak]);

  const give = (what: 'water' | 'sun') => {
    if (stage === 4) return;
    const w = water || what === 'water';
    const s = sun || what === 'sun';
    if (what === 'water') {
      setRain((r) => r + 1);
      play('d', 0.4);
    } else {
      setShine((x) => x + 1);
      play('e', 0.4);
    }
    if (w && s) {
      setWater(false);
      setSun(false);
      setStage((x) => x + 1);
    } else {
      setWater(w);
      setSun(s);
      speak(w ? 'The plant needs sunshine too!' : 'The plant is thirsty!', 'brocco');
    }
  };

  return (
    <Screen onBack={onBack} bg="#E8F7DD">
      <View style={styles.sky}>
        <PopIn k={`s${shine}`}>
          <Text style={[styles.sun, sun && { opacity: 1 }]}>☀️</Text>
        </PopIn>
        <PopIn k={`r${rain}`}>
          <Text style={[styles.cloud, water && { opacity: 1 }]}>🌧️</Text>
        </PopIn>
      </View>
      <View style={styles.bed}>
        <View style={styles.brocco}>
          <Buddy id="brocco" size={110} talking={who === 'brocco'} onPress={() => speak('Plants need two things to grow, water and sunshine.', 'brocco')} />
        </View>
        <PopIn k={stage}>
          <Text style={{ fontSize: STAGES[stage].size }}>{STAGES[stage].pic}</Text>
        </PopIn>
        <View style={styles.soil} />
      </View>
      <View style={styles.tools}>
        {stage < 4 ? (
          <>
            <Pressable accessibilityRole="button" accessibilityLabel="Water" onPress={() => give('water')} style={[styles.tool, { backgroundColor: '#CDEBFF' }]}>
              <Text style={styles.toolIcon}>💧</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Sunshine" onPress={() => give('sun')} style={[styles.tool, { backgroundColor: '#FFF1B8' }]}>
              <Text style={styles.toolIcon}>☀️</Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Plant a new seed"
            onPress={() => {
              setStage(0);
              speak('A new seed!', 'brocco');
            }}
            style={[styles.tool, { width: 200, backgroundColor: '#fff' }]}
          >
            <Text style={styles.toolIcon}>🌰</Text>
          </Pressable>
        )}
      </View>
      <Burst k={grown} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sky: { flexDirection: 'row', justifyContent: 'center', gap: 60, paddingTop: 70, height: 160 },
  sun: { fontSize: 64, opacity: 0.35 },
  cloud: { fontSize: 64, opacity: 0.35 },
  bed: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  brocco: { position: 'absolute', left: 16, bottom: 20 },
  soil: { width: 220, height: 40, borderRadius: 20, backgroundColor: '#8B5E3C', marginTop: -8 },
  tools: { flexDirection: 'row', justifyContent: 'center', gap: 30, paddingVertical: 30 },
  tool: { width: 110, height: 110, borderRadius: 55, alignItems: 'center', justifyContent: 'center' },
  toolIcon: { fontSize: 56, color: B.ink },
});
