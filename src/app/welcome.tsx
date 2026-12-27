// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { Animated, AccessibilityInfo, Easing, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, {
  Defs,
  RadialGradient,
  Stop,
  LinearGradient as LinearGradient2,
  Circle,
  Path,
  G,
} from 'react-native-svg';
import { colors, fonts } from '../theme';
import { ChromeButton, GhostButton } from '../components/ui';
const w = 'Valkryia';
// Valkryia logo, in the 1000-unit space of the original artwork.
const MARK_DOTS = [
  [229, 292],
  [301, 415],
  [374, 538],
  [446, 660],
];
const MARK_DOT_R = 41;
const MARK_LINE = 'M495 745 L742 285';
const MARK_LINE_LEN = Math.hypot(742 - 495, 745 - 285);
const MARK_BIG = [750, 270, 70];
const MARK_PINK = '#D5316D';
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);
export default function WelcomeScreen() {
  const e = useRouter(),
    c = useState(() => new Animated.Value(0))[0],
    S = useState(() => new Animated.Value(0))[0],
    C = useState(() => w.split('').map(() => new Animated.Value(0)))[0],
    V = useState(() => new Animated.Value(0))[0],
    dots = useState(() => MARK_DOTS.map(() => new Animated.Value(0)))[0],
    line = useState(() => new Animated.Value(0))[0],
    big = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    let e = false;
    return (
      AccessibilityInfo.isReduceMotionEnabled().then((t) => {
        e ||
          (t
            ? [c, S, V, ...C, ...dots, line, big].forEach((e) => e.setValue(1))
            : Animated.sequence([
                Animated.timing(c, {
                  toValue: 1,
                  duration: 1100,
                  easing: Easing.out(Easing.cubic),
                  useNativeDriver: true,
                }),
                // logo: dots first, then the line of the V draws upward, then the top dot
                Animated.stagger(
                  180,
                  dots.map((d) =>
                    Animated.spring(d, { toValue: 1, friction: 5, tension: 120, useNativeDriver: false }),
                  ),
                ),
                Animated.timing(line, {
                  toValue: 1,
                  duration: 650,
                  easing: Easing.inOut(Easing.cubic),
                  useNativeDriver: false,
                }),
                Animated.spring(big, { toValue: 1, friction: 4, tension: 110, useNativeDriver: false }),
                Animated.timing(S, {
                  toValue: 1,
                  duration: 500,
                  useNativeDriver: true,
                }),
                Animated.stagger(
                  70,
                  C.map((e) =>
                    Animated.spring(e, {
                      toValue: 1,
                      friction: 6,
                      tension: 90,
                      useNativeDriver: true,
                    }),
                  ),
                ),
                Animated.timing(V, {
                  toValue: 1,
                  duration: 600,
                  useNativeDriver: true,
                }),
              ]).start());
      }),
      () => {
        e = true;
      }
    );
  }, [c, S, C, V, dots, line, big]);
  const v = c.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });
  return (
    <LinearGradient
      colors={['#FCEDF2', '#FBF5F7', '#FAF1F4']}
      style={{
        flex: 1,
      }}
    >
      <SafeAreaView
        style={{
          flex: 1,
          paddingHorizontal: 24,
        }}
      >
        <View style={styles.center}>
          <Animated.View
            style={[
              styles.glow,
              {
                opacity: c,
                transform: [
                  {
                    scale: v,
                  },
                ],
              },
            ]}
          />
          <Animated.View
            style={{
              opacity: c,
              transform: [
                {
                  scale: v,
                },
              ],
            }}
          >
            <Svg
              width={200}
              height={200}
              viewBox="0 0 200 200"
              accessibilityElementsHidden={true}
              importantForAccessibility="no-hide-descendants"
            >
              <Defs>
                <RadialGradient id="pearl" cx="38%" cy="32%" r="70%">
                  <Stop offset="0" stopColor="#FFFFFF" />
                  <Stop offset="0.5" stopColor="#F9E4EC" />
                  <Stop offset="1" stopColor="#EBC3D2" />
                </RadialGradient>
                <LinearGradient2 id="chrome" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor="#FFFFFF" />
                  <Stop offset="0.45" stopColor="#CFC6D2" />
                  <Stop offset="0.6" stopColor="#F6F3F7" />
                  <Stop offset="1" stopColor="#A9A0AD" />
                </LinearGradient2>
              </Defs>
              <Circle cx="100" cy="100" r="78" fill="url(#pearl)" />
              <Circle cx="100" cy="100" r="78" fill="none" stroke="url(#chrome)" strokeWidth="3" />
              <G transform="translate(104 106) scale(0.14) translate(-503 -488)">
                {MARK_DOTS.map(([x, y], i) => (
                  <AnimatedCircle
                    key={i}
                    cx={x}
                    cy={y}
                    fill={MARK_PINK}
                    r={dots[i].interpolate({ inputRange: [0, 1], outputRange: [0, MARK_DOT_R] })}
                  />
                ))}
                <AnimatedPath
                  d={MARK_LINE}
                  stroke={MARK_PINK}
                  strokeWidth={66}
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={[MARK_LINE_LEN, MARK_LINE_LEN]}
                  strokeDashoffset={line.interpolate({ inputRange: [0, 1], outputRange: [MARK_LINE_LEN, 0] })}
                  opacity={line.interpolate({ inputRange: [0, 0.02, 1], outputRange: [0, 1, 1] })}
                />
                <AnimatedCircle
                  cx={MARK_BIG[0]}
                  cy={MARK_BIG[1]}
                  fill={MARK_PINK}
                  r={big.interpolate({ inputRange: [0, 1], outputRange: [0, MARK_BIG[2]] })}
                />
              </G>
              <Path
                d="M58 74 Q68 52 92 44"
                stroke="#FFFFFF"
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
                opacity={0.6}
              />
            </Svg>
          </Animated.View>
          <Animated.Text
            style={[
              styles.eyebrow,
              {
                opacity: S,
              },
            ]}
          >
            Welcome to
          </Animated.Text>
          <View
            accessible={true}
            accessibilityRole="header"
            accessibilityLabel="Valkryia"
            style={{
              flexDirection: 'row',
              marginTop: 4,
            }}
          >
            {w.split('').map((e, t) => (
              <Animated.Text
                style={[
                  styles.word,
                  'y' === e && {
                    color: colors.rose,
                  },
                  {
                    opacity: C[t],
                    transform: [
                      {
                        translateY: C[t].interpolate({
                          inputRange: [0, 1],
                          outputRange: [28, 0],
                        }),
                      },
                    ],
                  },
                ]}
                key={t}
              >
                {e}
              </Animated.Text>
            ))}
          </View>
          <Animated.View
            style={{
              opacity: V,
              alignItems: 'center',
            }}
          >
            <Svg width={200} height={20} viewBox="0 0 210 22">
              <Defs>
                <LinearGradient2 id="fl" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor="#D9D1DB" />
                  <Stop offset="0.5" stopColor="#A9A0AD" />
                  <Stop offset="1" stopColor="#E7E1E8" />
                </LinearGradient2>
              </Defs>
              <Path
                d="M6 14 C 50 4, 100 20, 150 10 S 198 6, 204 12"
                fill="none"
                stroke="url(#fl)"
                strokeWidth={4}
                strokeLinecap="round"
              />
            </Svg>
            <Text style={styles.tagline}>
              Your gentle companion through every cycle and every stage of life.
            </Text>
          </Animated.View>
        </View>
        <Animated.View
          style={{
            opacity: V,
            gap: 4,
            paddingBottom: 16,
          }}
        >
          <ChromeButton label="Get started" icon="arrow" onPress={() => e.push('/onboarding')} />
          <GhostButton
            label="I already have an account"
            onPress={() =>
              e.push({
                pathname: '/sign-in',
                params: {
                  mode: 'signin',
                },
              })
            }
          />
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 460,
    height: 460,
    borderRadius: 230,
    backgroundColor: 'rgba(246,190,208,0.35)',
    top: '50%',
    marginTop: -330,
  },
  eyebrow: {
    marginTop: 18,
    fontFamily: fonts.bold,
    fontSize: 14,
    letterSpacing: 4.5,
    textTransform: 'uppercase',
    color: '#A2577A',
  },
  word: {
    fontFamily: fonts.display,
    fontSize: 64,
    lineHeight: 72,
    letterSpacing: -2,
    color: colors.inkStrong,
  },
  tagline: {
    marginTop: 12,
    maxWidth: 290,
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 24,
    color: colors.soft,
  },
});
