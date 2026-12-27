// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useRouter } from 'expo-router';
import { useState, useRef } from 'react';
import { Animated, Modal, View, Text as Text2, Easing, StyleSheet } from 'react-native';
import { SUPPORT_WHEEL } from '../content/index';
import { H2, Body, ChromeButton, GhostButton } from './ui';
import Svg, { Defs, LinearGradient, Stop, Circle, G, Path, Text } from 'react-native-svg';
import { fonts, colors } from '../theme';
export function SupportWheel({ visible: e, onClose: n }) {
  const C = useRouter(),
    P = useState(() => new Animated.Value(0))[0],
    R = useRef(0),
    [M, k] = useState(false),
    [B, $] = useState(null),
    w = SUPPORT_WHEEL.length,
    D = 360 / w,
    E = () => {
      ($(null), n());
    },
    v = null != B ? SUPPORT_WHEEL[B] : null;
  return (
    <Modal visible={e} transparent={true} animationType="slide" onRequestClose={E}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <H2
            style={{
              fontSize: 22,
              lineHeight: 28,
            }}
          >
            Rough day?
          </H2>
          <Body>Low mood and poor sleep. Spin for a little support.</Body>
          <View
            style={{
              width: 280,
              height: 280,
              alignSelf: 'center',
            }}
          >
            <Animated.View
              style={{
                transform: [
                  {
                    rotate: P.interpolate({
                      inputRange: [0, 360],
                      outputRange: ['0deg', '360deg'],
                    }),
                  },
                ],
              }}
            >
              <Svg
                width={280}
                height={280}
                viewBox="0 0 280 280"
                accessibilityElementsHidden={true}
              >
                <Defs>
                  <LinearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
                    <Stop offset="0" stopColor="#FFFFFF" />
                    <Stop offset="0.45" stopColor="#D3CBD6" />
                    <Stop offset="0.6" stopColor="#F6F3F7" />
                    <Stop offset="1" stopColor="#A9A0AD" />
                  </LinearGradient>
                </Defs>
                <Circle cx={y} cy={y} r={137} fill="url(#rim)" />
                {SUPPORT_WHEEL.map((e, t) => {
                  const o = ((t * D - 90) * Math.PI) / 180,
                    l = (((t + 1) * D - 90) * Math.PI) / 180;
                  return (
                    <G key={e.label}>
                      <Path
                        d={`M${y} ${y} L${y + F * Math.cos(o)} ${y + F * Math.sin(o)} A${F} ${F} 0 0 1 ${y + F * Math.cos(l)} ${y + F * Math.sin(l)} Z`}
                        fill={b[t % 3]}
                        stroke="#E6D3DA"
                        strokeWidth={1.5}
                      />
                      {(() => {
                        const o = t * D + D / 2,
                          l = o > 90 && o < 270;
                        return (
                          <Text
                            x={y}
                            y={l ? 232 : 54}
                            fontSize={11.5}
                            fontFamily={fonts.bold}
                            fill={colors.ink}
                            textAnchor="middle"
                            transform={`rotate(${l ? o + 180 : o} ${y} ${y})`}
                          >
                            {e.label}
                          </Text>
                        );
                      })()}
                    </G>
                  );
                })}
                <Circle cx={y} cy={y} r={24} fill="url(#rim)" stroke="#BFB5C2" />
              </Svg>
            </Animated.View>
            <Svg
              width={28}
              height={30}
              viewBox="0 0 28 30"
              style={{
                position: 'absolute',
                left: 126,
                top: -8,
              }}
            >
              <Path
                d="M14 30 L2 4 Q14 -2 26 4 Z"
                fill={colors.rose}
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </Svg>
          </View>
          {v ? (
            <View
              style={{
                alignItems: 'center',
                gap: 6,
              }}
              accessibilityLiveRegion="polite"
            >
              <Text2
                style={{
                  fontFamily: fonts.display,
                  fontSize: 20,
                  color: colors.inkStrong,
                }}
              >
                {v.title}
              </Text2>
              <Body
                style={{
                  textAlign: 'center',
                }}
              >
                {v.text}
              </Body>
              <ChromeButton
                label={v.cta}
                style={{
                  alignSelf: 'stretch',
                  marginTop: 6,
                }}
                onPress={() => {
                  (E(), v.route && C.push(v.route));
                }}
              />
            </View>
          ) : (
            <ChromeButton
              label={M ? 'Spinning\u2026' : 'Spin the wheel'}
              disabled={M}
              onPress={() => {
                if (M) return;
                const e = Math.floor(Math.random() * w),
                  t = (360 - (e * D + D / 2)) % 360,
                  o = R.current - (R.current % 360);
                ((R.current = o + 1800 + t),
                  k(true),
                  Animated.timing(P, {
                    toValue: R.current,
                    duration: 3400,
                    easing: Easing.bezier(0.17, 0.67, 0.12, 1),
                    useNativeDriver: true,
                  }).start(() => {
                    (k(false), $(e));
                  }));
              }}
            />
          )}
          <GhostButton label="Not now" color={colors.soft} onPress={E} />
        </View>
      </View>
    </Modal>
  );
}
const F = 130,
  y = 140,
  b = ['#F8D3DE', '#FFFFFF', '#EADFF3'];
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(58,36,51,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 32,
    gap: 12,
  },
});
