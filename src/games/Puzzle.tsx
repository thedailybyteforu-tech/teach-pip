import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, PanResponder, StyleSheet, View } from 'react-native';
import { play } from '../lib/sfx';
import { ND } from '../theme';
import { Burst, Screen, pick, shuffle, useLater, useTalk } from '../ui';
import { ART } from '../zk/art';
import { Buddy, CAST, type BuddyId } from '../zk/characters';

const ALL = (Object.keys(CAST) as BuddyId[]).filter((id) => ART[id]);
const W = 240;
const H = 300;

/**
 * Puzzles with Roarbow: drag the pieces of a friend's picture into the frame. Pieces snap when
 * they're close, so little fingers don't need to be exact. 2 pieces first, then 3, then 4.
 */
export function Puzzle({ onBack }: { onBack: () => void }) {
  const later = useLater();
  const { who, speak } = useTalk();
  const [level, setLevel] = useState(2);
  const [round, setRound] = useState(0);
  const [buddy, setBuddy] = useState<BuddyId>(() => pick(ALL));
  const [placed, setPlaced] = useState<number[]>([]);
  const [won, setWon] = useState(0);
  const frame = useRef<React.ComponentRef<typeof View>>(null);
  const framePos = useRef({ x: 0, y: 0 });

  const pieces = useMemo(() => cut(level), [level]);
  const tray = useMemo(() => shuffle(pieces.map((_, i) => i)), [pieces, round]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setPlaced([]);
    speak('Put the pieces together!', 'roarbow');
  }, [round, speak]);

  const measure = () => frame.current?.measureInWindow((x, y) => (framePos.current = { x, y }));

  const onPlaced = (i: number) => {
    const p = [...placed, i];
    setPlaced(p);
    play('tock', 0.8);
    if (p.length === pieces.length) {
      play('c2', 0.6);
      speak("You did it!", "roarbow");
      setWon((w) => w + 1);
      later(1300, () => speak(CAST[buddy].line, buddy));
      later(3600, () => {
        setLevel((l) => (l >= 4 ? 4 : l + (won % 2)));
        setBuddy(pick(ALL.filter((b) => b !== buddy)));
        setRound((r) => r + 1);
      });
    } else if (p.length === pieces.length - 1) speak('Almost there!', 'roarbow');
  };

  return (
    <Screen onBack={onBack} bg="#FFF6E0">
      <View style={styles.top}>
        <Buddy id="roarbow" size={86} talking={who === 'roarbow'} onPress={() => speak('Put the pieces together!', 'roarbow')} />
      </View>
      <View ref={frame} onLayout={measure} style={styles.frame}>
        <View style={{ opacity: 0.18, position: 'absolute' }}>
          <Image source={ART[buddy]} style={{ width: W, height: H }} resizeMode="contain" />
        </View>
        {pieces.map((pc, i) => (
          <View key={i} pointerEvents="none" style={[styles.slot, { left: pc.x, top: pc.y, width: pc.w, height: pc.h }]}>
            {placed.includes(i) && <Slice buddy={buddy} pc={pc} />}
          </View>
        ))}
      </View>
      <View style={styles.tray}>
        {tray.map((i) =>
          placed.includes(i) ? (
            <View key={`${round}-${i}`} style={{ width: pieces[i].w * 0.62, height: pieces[i].h * 0.62 }} />
          ) : (
            <Piece key={`${round}-${i}`} buddy={buddy} pc={pieces[i]} framePos={framePos} onPlace={() => onPlaced(i)} onStart={measure} />
          ),
        )}
      </View>
      <Burst k={won} />
    </Screen>
  );
}

interface Pc { x: number; y: number; w: number; h: number }
function cut(n: number): Pc[] {
  if (n === 2) return [{ x: 0, y: 0, w: W, h: H / 2 }, { x: 0, y: H / 2, w: W, h: H / 2 }];
  if (n === 3) return [{ x: 0, y: 0, w: W, h: H / 3 }, { x: 0, y: H / 3, w: W, h: H / 3 }, { x: 0, y: (2 * H) / 3, w: W, h: H / 3 }];
  return [{ x: 0, y: 0, w: W / 2, h: H / 2 }, { x: W / 2, y: 0, w: W / 2, h: H / 2 }, { x: 0, y: H / 2, w: W / 2, h: H / 2 }, { x: W / 2, y: H / 2, w: W / 2, h: H / 2 }];
}

function Slice({ buddy, pc, scale = 1 }: { buddy: BuddyId; pc: Pc; scale?: number }) {
  return (
    <View style={{ width: pc.w * scale, height: pc.h * scale, overflow: 'hidden', borderRadius: 6 }}>
      <Image source={ART[buddy]} style={{ width: W * scale, height: H * scale, marginLeft: -pc.x * scale, marginTop: -pc.y * scale }} resizeMode="contain" />
    </View>
  );
}

const S = 0.62;
function Piece({ buddy, pc, framePos, onPlace, onStart }: { buddy: BuddyId; pc: Pc; framePos: React.MutableRefObject<{ x: number; y: number }>; onPlace: () => void; onStart: () => void }) {
  const pos = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;
  const me = useRef<React.ComponentRef<typeof View>>(null);
  const start = useRef({ x: 0, y: 0 });
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          onStart();
          me.current?.measureInWindow((x, y) => (start.current = { x, y }));
          Animated.spring(scale, { toValue: 1 / S, useNativeDriver: ND }).start();
          play('pop', 0.3);
        },
        onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], { useNativeDriver: false }),
        onPanResponderRelease: (_, g) => {
          // Where the piece's top-left is now (it grows around its centre to full size).
          const cx = start.current.x + g.dx + (pc.w * S) / 2;
          const cy = start.current.y + g.dy + (pc.h * S) / 2;
          const tx = framePos.current.x + pc.x + pc.w / 2;
          const ty = framePos.current.y + pc.y + pc.h / 2;
          if (Math.hypot(cx - tx, cy - ty) < 80) onPlace();
          else {
            Animated.spring(pos, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }).start();
            Animated.spring(scale, { toValue: 1, useNativeDriver: ND }).start();
          }
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return (
    <Animated.View ref={me} {...responder.panHandlers} style={[styles.piece, { touchAction: 'none' } as object, { transform: [...pos.getTranslateTransform(), { scale }] }]}>
      <Slice buddy={buddy} pc={pc} scale={S} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', paddingTop: 10, height: 120, justifyContent: 'flex-end' },
  frame: { alignSelf: 'center', width: W, height: H, borderRadius: 20, backgroundColor: '#fff', borderWidth: 4, borderColor: '#F2D9A0', borderStyle: 'dashed' },
  slot: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(160,130,80,0.25)' },
  tray: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 14, padding: 10, zIndex: 5 },
  piece: { backgroundColor: '#fff', borderRadius: 8, borderWidth: 2, borderColor: '#F2D9A0', zIndex: 10 },
});
