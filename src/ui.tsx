import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { hush, say, type VoiceId } from './lib/voice';
import { B, ND } from './theme';
import type { BuddyId } from './zk/characters';
import { cheer } from './zk/cheer';

/** Lines that celebrate something the child did: the speaker shows their cheering pose. */
const HAPPY = /(you did it|well done|great job|^yes|that's|it fits|a match|you found|is here|nom nom|looking good|i love it|so big|is for|make |is still|it floats|it sinks|it sprouted|a sunflower|it's me|thank you|oink oink! hello)/i;

/** A game screen: a big round back button and the game below. */
export function Screen({ onBack, bg = B.bg, children }: { onBack: () => void; bg?: string; children: React.ReactNode }) {
  useEffect(() => () => hush(), []);
  return (
    <View style={[styles.screen, { backgroundColor: bg }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back to games" onPress={onBack} style={styles.back} hitSlop={12}>
        <Text style={styles.backText}>🏠</Text>
      </Pressable>
      {children}
    </View>
  );
}

/**
 * Who is talking right now, so their picture can bounce along. Recorded lines play in the
 * character's own voice; the talking bounce runs for about as long as the line.
 */
export function useTalk() {
  const [who, setWho] = useState<BuddyId | null>(null);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (t.current) clearTimeout(t.current);
  }, []);
  const speak = useCallback((text: string, id: BuddyId | 'pip', ms?: number) => {
    say(text, id as VoiceId);
    if (id === 'pip') return;
    setWho(id);
    if (HAPPY.test(text)) cheer(id);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setWho(null), ms ?? Math.max(900, text.length * 70));
  }, []);
  return { who, speak };
}

/** Run steps one after another with pauses; cancelled when the screen closes. */
export function useLater() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return useCallback((ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
}

/** A spring-in pop each time `k` changes. */
export function PopIn({ k, children, style }: { k: string | number; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    s.setValue(0.3);
    Animated.spring(s, { toValue: 1, friction: 4, tension: 120, useNativeDriver: ND }).start();
  }, [k, s]);
  return <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>;
}

/** A gentle side-to-side wiggle, used for "not that one" instead of any failure sound. */
export function useWiggle() {
  const v = useRef(new Animated.Value(0)).current;
  const go = useCallback(() => {
    v.setValue(0);
    Animated.sequence(
      [8, -8, 6, -6, 0].map((x) => Animated.timing(v, { toValue: x, duration: 70, easing: Easing.linear, useNativeDriver: ND })),
    ).start();
  }, [v]);
  return { style: { transform: [{ translateX: v }] }, go };
}

const BURST = ['⭐', '✨', '💛', '🌟', '💫', '🎉'];

/** A happy burst of stars from the middle of the screen. Changes to `k` set it off. */
export function Burst({ k }: { k: number }) {
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!k) return;
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: ND }).start();
  }, [k, v]);
  return (
    <View pointerEvents="none" style={styles.burst}>
      {BURST.concat(BURST).map((e, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <Animated.Text
            key={i}
            style={{
              position: 'absolute',
              fontSize: 30,
              opacity: v.interpolate({ inputRange: [0, 0.1, 0.75, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * 150] }) },
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * 150] }) },
                { scale: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.3, 1.2, 0.8] }) },
              ],
            }}
          >
            {e}
          </Animated.Text>
        );
      })}
    </View>
  );
}

export const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
export function shuffle<T>(a: readonly T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  back: {
    position: 'absolute',
    top: 10,
    left: 12,
    zIndex: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  backText: { fontSize: 26 },
  burst: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', zIndex: 30 },
});
