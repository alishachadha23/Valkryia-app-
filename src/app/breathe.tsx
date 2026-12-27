// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useApp } from '../data/store';
import { useState, useRef, useEffect } from 'react';
import {
  Animated,
  AccessibilityInfo,
  Easing,
  View,
  Pressable,
  Text,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { BREATH_PATTERNS, POSES } from '../content/index';
import { Screen, Header, Card, Body, ChromeButton, H2, Strong, Small } from '../components/ui';
import { fonts, colors } from '../theme';
import Svg, { Defs, RadialGradient, Stop, LinearGradient, Path } from 'react-native-svg';
const j = 8,
  S = 1,
  F = 0.58;
export default function BreatheScreen() {
  // The balloon stage shrinks on shorter screens so Start shows without scrolling (380 at most).
  const { height: winH } = useWindowDimensions(),
    stageH = Math.round(Math.min(380, Math.max(280, winH * 0.375))),
    k = stageH / 380;
  const e = useApp(),
    [n, C] = useState(0),
    [w, v] = useState(false),
    [R, B] = useState(false),
    [E, D] = useState(0),
    [P, L] = useState(0),
    [I, M] = useState(0),
    z = useState(() => new Animated.Value(F))[0],
    T = useState(() => new Animated.Value(0))[0],
    A = useRef(null),
    [V, W] = useState(e.settings.reduceMotion);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((t) => W(t || e.settings.reduceMotion));
  }, [e.settings.reduceMotion]);
  const _ = BREATH_PATTERNS[n].phases,
    H = (e = false) => {
      (A.current && clearInterval(A.current),
        (A.current = null),
        v(false),
        B(e),
        Animated.timing(z, {
          toValue: F,
          duration: 800,
          useNativeDriver: true,
        }).start());
    };
  useEffect(
    () => () => {
      A.current && clearInterval(A.current);
    },
    [],
  );
  const O = (e) => {
      const [, t, o] = _[e];
      (D(e),
        L(t),
        'hold' !== o &&
          Animated.timing(z, {
            toValue: 'in' === o ? S : F,
            duration: V ? 0 : 1e3 * t,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }).start());
    },
    N = () => {
      (B(false), v(true), M(1), O(0));
      let e = 0,
        t = 1,
        o = _[0][1];
      (A.current && clearInterval(A.current),
        (A.current = setInterval(() => {
          ((o -= 1),
            o > 0
              ? L(o)
              : ((e += 1),
                e >= _.length && ((e = 0), (t += 1)),
                t > j ? H(true) : (M(t), (o = _[e][1]), O(e))));
        }, 1e3)));
    };
  useEffect(() => {
    if (!w || V) return void T.setValue(0);
    const e = Animated.loop(
      Animated.timing(T, {
        toValue: 1,
        duration: 3900,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );
    return (e.start(), () => e.stop());
  }, [w, V, T]);
  const G = w ? _[E][0] : R ? 'Well done' : 'Ready when you are',
    q = w ? String(P) : R ? '8 of 8 breaths' : _.map((e) => e[1]).join(' \xb7 ') + ' seconds';
  return (
    <Screen>
      <Header
        back="Back"
        eyebrow="Mindfulness"
        title="Breathe and restore"
        sub="One quiet minute for you. Follow the balloon."
      />
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Breathing pattern"
        style={{
          flexDirection: 'row',
          gap: 8,
        }}
      >
        {BREATH_PATTERNS.map((e, t) => (
          <Pressable
            onPress={() => {
              (H(), C(t));
            }}
            accessibilityRole="radio"
            accessibilityState={{
              checked: t === n,
            }}
            style={[styles.pattern, t === n && styles.patternOn]}
            key={e.name}
          >
            <Text
              style={{
                fontFamily: fonts.bold,
                fontSize: 15,
                color: colors.ink,
              }}
            >
              {e.name}
            </Text>
            <Text
              style={{
                fontFamily: fonts.medium,
                fontSize: 11.5,
                lineHeight: 15,
                color: colors.soft,
              }}
            >
              {e.sub}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={[styles.stage, { height: stageH }]}>
        {w
          ? [0, 1, 2].map((e) => {
              const t = Animated.modulo(Animated.add(T, e / 3), 1);
              return (
                <Animated.View
                  style={[
                    styles.ring,
                    {
                      top: 80 * k,
                      width: 180 * k,
                      height: 180 * k,
                      borderRadius: 90 * k,
                      opacity: t.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.8, 0],
                      }),
                      transform: [
                        {
                          scale: t.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.7, 2.1],
                          }),
                        },
                      ],
                    },
                  ]}
                  key={e}
                />
              );
            })
          : null}
        <Text style={styles.cycle}>{w ? `Breath ${I} of ${j}` : ''}</Text>
        <Animated.View
          style={{
            // Fixed-size labels sit at the bottom, so lift the balloon a little more on short stages.
            marginTop: -30 * k - (380 - stageH) * 0.15,
            transform: [
              {
                scale: Animated.multiply(z, k),
              },
            ],
          }}
        >
          <Svg width={200} height={250} viewBox="0 0 200 250" accessibilityElementsHidden={true}>
            <Defs>
              <RadialGradient id="bl" cx="35%" cy="30%" r="75%">
                <Stop offset="0" stopColor="#FFF6F8" />
                <Stop offset="0.45" stopColor="#F8C9D6" />
                <Stop offset="1" stopColor="#E28CA7" />
              </RadialGradient>
              <LinearGradient id="bk" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" />
                <Stop offset="0.5" stopColor="#CFC6D2" />
                <Stop offset="1" stopColor="#9E95A3" />
              </LinearGradient>
            </Defs>
            <Path
              d="M100 6 C152 6 186 46 186 96 C186 146 146 182 104 190 L96 190 C54 182 14 146 14 96 C14 46 48 6 100 6 Z"
              fill="url(#bl)"
            />
            <Path
              d="M52 56 Q62 32 90 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={9}
              strokeLinecap="round"
              opacity={0.8}
            />
            <Path d="M92 190 L108 190 L104 200 L96 200 Z" fill="url(#bk)" />
            <Path
              d="M100 200 C92 214 110 224 100 238 S94 250 100 250"
              fill="none"
              stroke="#BDB3C1"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </Svg>
        </Animated.View>
        <View style={styles.labels} accessibilityLiveRegion="polite">
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 24,
              color: colors.inkStrong,
            }}
          >
            {G}
          </Text>
          <Text
            style={{
              fontFamily: fonts.semibold,
              fontSize: 15,
              color: colors.soft,
            }}
          >
            {q}
          </Text>
        </View>
      </View>
      {R ? (
        <Card>
          <Body
            style={{
              color: colors.ink,
            }}
          >
            Lovely. You just took 8 slow breaths for yourself. Notice how your shoulders feel now.
          </Body>
        </Card>
      ) : null}
      <ChromeButton
        label={w ? 'Pause' : R ? 'Breathe again' : 'Start'}
        onPress={() => (w ? H() : N())}
      />
      <View
        style={{
          gap: 10,
          marginTop: 8,
        }}
      >
        <H2
          style={{
            fontSize: 20,
          }}
        >
          Gentle poses
        </H2>
        <Body
          style={{
            fontSize: 14,
          }}
        >
          Slow poses often used to ease stress and tension. Hold each one while breathing slowly.
        </Body>
        {POSES.map((e) => (
          <Card
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
            }}
            key={e.name}
          >
            <View style={styles.poseIcon}>
              <Svg
                width={44}
                height={44}
                viewBox="0 0 48 48"
                fill="none"
                stroke={colors.ink}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <Path d={e.icon} />
              </Svg>
            </View>
            <View
              style={{
                flex: 1,
                gap: 2,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <Strong>{e.name}</Strong>
                <Text
                  style={{
                    fontFamily: fonts.semibold,
                    fontSize: 12.5,
                    color: colors.roseText,
                  }}
                >
                  {e.time}
                </Text>
              </View>
              <Small
                style={{
                  fontStyle: 'italic',
                }}
              >
                {e.sanskrit}
              </Small>
              <Small
                style={{
                  color: colors.soft,
                  fontSize: 13,
                }}
              >
                {e.why}
              </Small>
            </View>
          </Card>
        ))}
        <Small>
          Skip any pose that hurts. If you're pregnant or have a health condition, check with your
          doctor first.
        </Small>
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  pattern: {
    flex: 1,
    padding: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: '#EBD9DF',
    gap: 2,
  },
  patternOn: {
    borderColor: colors.rose,
    borderWidth: 1.5,
    backgroundColor: '#FFF7F9',
  },
  stage: {
    height: 380,
    borderRadius: 32,
    backgroundColor: '#FBEAF0',
    borderWidth: 1,
    borderColor: '#F0DDE4',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    borderColor: 'rgba(226,140,167,0.5)',
    top: 80,
  },
  cycle: {
    position: 'absolute',
    top: 18,
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.muted,
  },
  labels: {
    position: 'absolute',
    bottom: 20,
    alignItems: 'center',
    gap: 2,
  },
  poseIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#FBEDF2',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
