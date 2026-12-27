// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import {
  PlumCard,
  Card,
  H2,
  Segmented,
  ChipRow,
  Body,
  ChromeButton,
  Small,
  SoftButton,
  Tick,
  EmptyState,
  Strong,
  GhostButton,
} from './ui';
import {
  View,
  Text,
  Pressable,
  Animated,
  Easing,
  StyleSheet,
  TextInput,
  Modal,
} from 'react-native';
import { fonts, colors } from '../theme';
import { useApp, useToday } from '../data/store';
import { useRouter } from 'expo-router';
import { MOOD_GOOD, MOOD_LOW, MOOD_COLORS, QUIZ, LOW_MOOD } from '../content/index';
import { useState, useEffect } from 'react';
import Svg, { Defs, ClipPath, Path, Rect, LinearGradient, Stop, Circle, G } from 'react-native-svg';
import {
  weekTotals,
  moodBreakdown,
  cycleLengths,
  symptomGrid,
  outOfRange,
} from '../logic/insights';
import { parseISO, fmtShort, today } from '../lib/dates';
import { cycleCard, profileFor, testPatterns, observationsFrom, PATTERN_TEXT } from '../logic/models';
import { cycleLengthsFromStarts } from '../logic/models/cycle';
import MODEL_CONSTANTS from '../logic/models/constants.json';
export function DaysSinceCard({ days: e, onLog: t }) {
  // The grid counts cycle days: the day her period started is day 1, so today is (days since) + 1.
  const o = e == null ? 0 : e + 1,
    l = Array.from(
      {
        length: 42,
      },
      (e, t) => t + 1,
    );
  return (
    <PlumCard>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 10,
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: fonts.bold,
              fontSize: 14,
              color: '#FFFFFF',
            }}
          >
            Days since last period
          </Text>
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 60,
              lineHeight: 64,
              color: '#FFFFFF',
              letterSpacing: -2,
            }}
          >
            {e ?? '\u2013'}
          </Text>
        </View>
        <Pressable onPress={t} accessibilityRole="button" style={styles.glassBtn}>
          <Text
            style={{
              fontFamily: fonts.bold,
              fontSize: 13.5,
              color: '#FFFFFF',
            }}
          >
            Log period
          </Text>
        </Pressable>
      </View>
      <Text
        style={{
          fontFamily: fonts.medium,
          fontSize: 12.5,
          lineHeight: 18,
          color: 'rgba(255,255,255,0.78)',
        }}
      >
        {null == e
          ? 'Log your period to start counting.'
          : o > 35
            ? 'Typical cycles are 21 to 35 days. Long cycles are common with PCOS; mention it to your doctor.'
            : 'Typical cycles are 21 to 35 days.'}
      </Text>
      {null != e ? (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            marginHorizontal: -2.5,
          }}
          accessibilityElementsHidden={true}
          importantForAccessibility="no-hide-descendants"
        >
          {l.map((e) => {
            const t =
                e <= 5
                  ? '#F2A9BE'
                  : e <= 20
                    ? 'rgba(255,255,255,0.10)'
                    : e <= 35
                      ? '#F6E3EA'
                      : e <= o
                        ? colors.coral
                        : 'rgba(255,255,255,0.05)',
              l =
                e <= 5 || (e > 20 && e <= o) || (e > 20 && e <= 35)
                  ? colors.inkStrong
                  : 'rgba(255,255,255,0.6)';
            return (
              <View
                style={{
                  width: '14.285714285714286%',
                  padding: 2.5,
                }}
                key={e}
              >
                <View
                  style={[
                    {
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: t,
                      alignItems: 'center',
                      justifyContent: 'center',
                    },
                    e === o && {
                      borderWidth: 2,
                      borderColor: '#FFFFFF',
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bold,
                      fontSize: 11,
                      color: l,
                    }}
                  >
                    {e}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}
    </PlumCard>
  );
}
export function MoodCard() {
  const e = useApp(),
    o = useToday(),
    l = useRouter(),
    s = false !== o.moodGood,
    r = s ? MOOD_GOOD : MOOD_LOW,
    n = o.moods.filter((e) => r.includes(e)),
    i =
      null == o.moodGood
        ? 'Tap how today feels. It helps you spot patterns over time.'
        : s
          ? n.length
            ? `Love that you're feeling ${n.join(' and ').toLowerCase()}.`
            : 'Glad today feels good.'
          : n.length
            ? `Feeling ${n.join(' and ').toLowerCase()} is hard. Be gentle with yourself today.`
            : "Thanks for checking in. Tap what fits, if you'd like.";
  return (
    <Card>
      <H2>How do you feel today?</H2>
      <Segmented
        label="How do you feel"
        value={null == o.moodGood ? 'none' : s ? 'good' : 'low'}
        options={[
          {
            value: 'good',
            label: 'Good',
          },
          {
            value: 'low',
            label: 'Low',
          },
        ]}
        onChange={(t) =>
          e.updateLog({
            moodGood: 'good' === t,
            moods: [],
          })
        }
      />
      {null != o.moodGood ? (
        <ChipRow
          options={r}
          selected={o.moods}
          onToggle={(t) =>
            e.updateLog({
              moods: o.moods.includes(t) ? o.moods.filter((e) => e !== t) : [...o.moods, t],
            })
          }
        />
      ) : null}
      <View
        style={{
          padding: 12,
          borderRadius: 16,
          borderTopLeftRadius: 6,
          backgroundColor: '#FBF1F4',
        }}
      >
        <Body
          style={{
            fontSize: 14,
          }}
        >
          {i}
        </Body>
      </View>
      {false === o.moodGood ? (
        <ChromeButton label="Take a 2-minute breather" onPress={() => l.push('/breathe')} />
      ) : null}
    </Card>
  );
}
export function WaterCard() {
  const e = useApp(),
    t = useToday().water,
    r = useState(() => new Animated.Value(t))[0],
    n = useState(() => new Animated.Value(0))[0];
  (useEffect(() => {
    Animated.spring(r, {
      toValue: t,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, [t, r]),
    useEffect(() => {
      const e = Animated.loop(
        Animated.timing(n, {
          toValue: 1,
          duration: 2600,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      return (e.start(), () => e.stop());
    }, [n]));
  const a = r.interpolate({
      inputRange: [0, 10],
      outputRange: [98, 6],
    }),
    d = n.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 40],
    });
  return (
    <Card
      style={{
        flex: 1,
        alignItems: 'center',
        gap: 10,
      }}
    >
      <View
        style={{
          alignSelf: 'stretch',
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <H2
          style={{
            fontSize: 16,
          }}
        >
          Water
        </H2>
        <Small>
          {t}
          {' / 10'}
        </Small>
      </View>
      <View
        style={{
          width: 78,
          height: 98,
        }}
        accessible={true}
        accessibilityLabel={`${t} of 10 glasses of water`}
      >
        <Svg width={78} height={98} viewBox="0 0 78 98" style={StyleSheet.absoluteFill}>
          <Defs>
            <ClipPath id="g">
              <Path d="M9 4 L69 4 L62 94 L16 94 Z" />
            </ClipPath>
          </Defs>
          <Rect x={0} y={0} width={78} height={98} fill="#FBF3F5" clipPath="url(#g)" />
        </Svg>
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              overflow: 'hidden',
            },
          ]}
        >
          <Animated.View
            style={{
              position: 'absolute',
              left: -40,
              width: 160,
              height: 120,
              transform: [
                {
                  translateY: a,
                },
                {
                  translateX: d,
                },
              ],
            }}
          >
            <Svg width={160} height={120} viewBox="0 0 160 120">
              <Defs>
                <LinearGradient id="liq" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#F4B6C8" />
                  <Stop offset="1" stopColor="#D9668C" />
                </LinearGradient>
              </Defs>
              <Path
                d="M0 4 Q10 0 20 4 T40 4 T60 4 T80 4 T100 4 T120 4 T140 4 T160 4 V120 H0 Z"
                fill="url(#liq)"
              />
            </Svg>
          </Animated.View>
        </View>
        <Svg width={78} height={98} viewBox="0 0 78 98" style={StyleSheet.absoluteFill}>
          <Path
            d="M0 0 H78 V98 H0 Z M9 4 L16 94 L62 94 L69 4 Z"
            fill="#FFFFFF"
            fillRule="evenodd"
          />
          <Path
            d="M9 4 L69 4 L62 94 L16 94 Z"
            fill="none"
            stroke="#D7C9D1"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <Path
            d="M17 14 L21 82"
            stroke="#FFFFFF"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.7}
          />
        </Svg>
      </View>
      <View
        style={{
          flexDirection: 'row',
          gap: 10,
        }}
      >
        <RoundBtn
          label="−"
          a11y="One glass less"
          onPress={() =>
            e.updateLog({
              water: Math.max(0, t - 1),
            })
          }
        />
        <RoundBtn
          label="+"
          a11y="One glass more"
          onPress={() =>
            e.updateLog({
              water: Math.min(10, t + 1),
            })
          }
        />
      </View>
    </Card>
  );
}
export function MovementCard() {
  const e = useApp(),
    t = useToday(),
    o = weekTotals(e.logs).movement,
    l = 2 * Math.PI * 30,
    s = Math.min(1, o / 150);
  return (
    <Card
      style={{
        flex: 1,
        alignItems: 'center',
        gap: 10,
      }}
    >
      <View
        style={{
          alignSelf: 'stretch',
        }}
      >
        <H2
          style={{
            fontSize: 16,
          }}
        >
          Movement
        </H2>
      </View>
      <Svg
        width={76}
        height={76}
        viewBox="0 0 76 76"
        accessibilityLabel={`${o} of 150 active minutes this week`}
      >
        <Defs>
          <LinearGradient id="rg" x1="0" x2="1">
            <Stop offset="0" stopColor="#F2A9BE" />
            <Stop offset="1" stopColor={colors.rose} />
          </LinearGradient>
        </Defs>
        <Circle cx={38} cy={38} r={30} fill="none" stroke="#F1E2E7" strokeWidth={8} />
        <Circle
          cx={38}
          cy={38}
          r={30}
          fill="none"
          stroke="url(#rg)"
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={`${l * s} ${l}`}
          transform="rotate(-90 38 38)"
        />
      </Svg>
      <View
        style={{
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: 20,
            color: colors.inkStrong,
          }}
        >
          {o}
          {' min'}
        </Text>
        <Small>of 150 this week</Small>
      </View>
      <SoftButton
        label="+10 min"
        onPress={() =>
          e.updateLog({
            movementMin: t.movementMin + 10,
          })
        }
        style={{
          height: 44,
          alignSelf: 'stretch',
        }}
      />
    </Card>
  );
}
export function SupplementCard() {
  const e = useApp(),
    { days: t, supplement: o } = weekTotals(e.logs),
    l = e.settings.supplementName || 'Your supplement';
  return (
    <Card>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <H2
          style={{
            fontSize: 16,
          }}
        >
          {l}
        </H2>
        <Small>
          {o.filter(Boolean).length}
          {' of 7 days'}
        </Small>
      </View>
      <Small>
        As prescribed by your doctor. Tap a day when you've taken it. Change the name in Settings.
      </Small>
      <View
        style={{
          flexDirection: 'row',
          gap: 4,
        }}
      >
        {t.map((t, l) => {
          const s = o[l],
            r = parseISO(t).toLocaleDateString('en-IN', {
              weekday: 'narrow',
            });
          return (
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                gap: 6,
              }}
              key={t}
            >
              <Small
                style={{
                  fontFamily: fonts.semibold,
                }}
              >
                {r}
              </Small>
              <Pressable
                onPress={() =>
                  e.updateLog(
                    {
                      supplementTaken: !s,
                    },
                    t,
                  )
                }
                accessibilityRole="checkbox"
                accessibilityState={{
                  checked: s,
                }}
                accessibilityLabel={`${fmtShort(t)}${s ? ', taken' : ', not taken'}`}
                style={{
                  // Shrinks to fit seven across at large text and display sizes.
                  width: '100%',
                  maxWidth: 40,
                  aspectRatio: 1,
                  borderRadius: 20,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: s ? colors.rose : '#FFFFFF',
                  borderWidth: s ? 0 : 1.5,
                  borderColor: '#D9C6CF',
                  borderStyle: s ? 'solid' : 'dashed',
                }}
              >
                {s ? <Tick color="#FFFFFF" size={16} /> : null}
              </Pressable>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
export function MoodGaugeCard() {
  const e = useApp(),
    { entries: t, total: o } = moodBreakdown(e.logs, 14);
  if (!o)
    return (
      <Card>
        <H2>Your moods</H2>
        <EmptyState
          title="No moods yet"
          text="Use “How do you feel today?” on Home, and your two-week picture builds here."
        />
      </Card>
    );
  const l = 92,
    s = t.map(([e, s], r) => {
      const n = 180 + t.slice(0, r).reduce((e, [, t]) => e + (180 * t) / o, 0),
        i = (180 * s) / o,
        a = ((n + 1) * Math.PI) / 180,
        d = ((n + i - 1) * Math.PI) / 180;
      return {
        name: e,
        v: s,
        d: `M${120 + l * Math.cos(a)} ${118 + l * Math.sin(a)} A92 92 0 0 1 ${120 + l * Math.cos(d)} ${118 + l * Math.sin(d)}`,
        color: MOOD_COLORS[e] ?? '#E6D3DA',
      };
    }),
    [r, n] = t[0];
  return (
    <Card>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <H2>Your moods</H2>
        <Small>Last 14 days</Small>
      </View>
      <View
        style={{
          alignItems: 'center',
        }}
      >
        <Svg
          width={240}
          height={132}
          viewBox="0 0 240 132"
          accessibilityLabel={t.map(([e, t]) => `${e} ${t} days`).join(', ')}
        >
          {s.map((e) => (
            <Path d={e.d} fill="none" stroke={e.color} strokeWidth={34} key={e.name} />
          ))}
        </Svg>
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 28,
              color: colors.inkStrong,
            }}
          >
            {Math.round((n / o) * 100)}%
          </Text>
          <Small
            style={{
              color: colors.soft,
            }}
          >
            {r}, your most common mood
          </Small>
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        {s.map((e) => (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
            }}
            key={e.name}
          >
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: e.color,
              }}
            />
            <Small
              style={{
                color: colors.soft,
              }}
            >
              {e.name}
              {' \xb7 '}
              {e.v}d
            </Small>
          </View>
        ))}
      </View>
    </Card>
  );
}
export function CycleBarsCard() {
  const e = useApp(),
    t = cycleLengths(e.periods);
  if (!t.length)
    return (
      <Card>
        <H2>Your recent cycles</H2>
        <EmptyState
          title="Not enough periods yet"
          text="Log two period starts and your cycle lengths appear here."
        />
      </Card>
    );
  const o = Math.max(50, ...t.map((e) => e.days)),
    l = t.some((e) => e.days > 35),
    // Feature A (lab winner): typical length and the range that holds about 80% of her cycles
    cc = cycleCard(cycleLengthsFromStarts(e.periods.map((p) => p.start)), profileFor(e.answers?.concern));
  return (
    <Card>
      <H2>Your recent cycles</H2>
      {cc ? (
        <Body style={{ fontSize: 14 }}>
          {`Your typical cycle: about ${Math.round(cc.typical)} days. Usually between ${Math.round(cc.lo)} and ${Math.round(cc.hi)} days. ${
            cc.cycles < 3 ? `An early estimate from ${cc.cycles} cycle${cc.cycles > 1 ? 's' : ''}; it gets sharper as you log more.` : `Based on ${cc.cycles} cycles you logged.`
          }`}
        </Body>
      ) : null}
      {t.map((e, t) => (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}
          key={t}
        >
          <Small
            style={{
              width: 32,
              color: colors.soft,
            }}
          >
            {e.label}
          </Small>
          <View
            style={{
              flex: 1,
              height: 22,
              borderRadius: 11,
              backgroundColor: '#F4EAEE',
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: (e.days / o) * 100 + '%',
                height: '100%',
                borderRadius: 11,
                backgroundColor: e.days > 35 ? colors.rose : colors.blush,
              }}
            />
          </View>
          <Strong
            style={{
              width: 62,
              textAlign: 'right',
              fontSize: 13.5,
            }}
          >
            {e.days}
            {' days'}
          </Strong>
        </View>
      ))}
      <Body
        style={{
          fontSize: 14,
        }}
      >
        {l
          ? "Some cycles are over 35 days. That's worth mentioning to your doctor, so it's in your visit summary."
          : 'Your cycles are within the typical 21 to 35 days.'}
      </Body>
    </Card>
  );
}
export function SymptomGridCard() {
  const e = useApp(),
    { rows: t } = symptomGrid(e.logs, 14, 5);
  return t.length ? (
    <Card>
      <H2>Last 14 days</H2>
      {t.map((e) => (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
          }}
          key={e.name}
        >
          <Small
            numberOfLines={1}
            style={{
              width: 96,
              color: colors.soft,
            }}
          >
            {e.name}
          </Small>
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              gap: 3,
            }}
          >
            {e.cells.map((e, t) => (
              <View
                style={{
                  flex: 1,
                  aspectRatio: 1,
                  borderRadius: 4,
                  backgroundColor: e ? colors.rose : '#F4EAEE',
                }}
                key={t}
              />
            ))}
          </View>
        </View>
      ))}
      <Small>Each square is one day, today on the right.</Small>
    </Card>
  ) : (
    <Card>
      <H2>Last 14 days</H2>
      <EmptyState
        title="No symptoms logged"
        text="Log pain, PCOS symptoms or cravings in the daily log, and patterns show up here."
      />
    </Card>
  );
}
export function HairFallCard() {
  const e = useApp(),
    t = useToday(),
    o = t.hairFall ?? 0;
  return (
    <Card>
      <H2>Hair fall</H2>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <Body
          style={{
            fontSize: 14,
          }}
        >
          How much today?
        </Body>
        <Strong>{o ? F[o] : 'Not logged'}</Strong>
      </View>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel="Hair fall severity"
        accessibilityValue={{
          text: o ? F[o] : 'Not logged',
        }}
        style={{
          flexDirection: 'row',
          gap: 6,
        }}
      >
        {[1, 2, 3, 4, 5].map((t) => (
          <Pressable
            onPress={() =>
              e.updateLog({
                hairFall: t,
              })
            }
            accessibilityLabel={F[t]}
            style={{
              flex: 1,
              height: 36,
              borderRadius: 10,
              backgroundColor: t <= o ? colors.rose : '#F4EAEE',
              opacity: t <= o ? 0.35 + 0.13 * t : 1,
            }}
            key={t}
          />
        ))}
      </View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <Small>Very mild</Small>
        <Small>Very severe</Small>
      </View>
      <Strong
        style={{
          fontSize: 14,
        }}
      >
        Compared to last month, it has…
      </Strong>
      <Segmented
        label="Hair fall trend"
        value={t.hairTrend ?? 'none'}
        options={[
          {
            value: 'reduced',
            label: 'Reduced',
          },
          {
            value: 'same',
            label: 'Same',
          },
          {
            value: 'increased',
            label: 'Increased',
          },
        ]}
        onChange={(t) =>
          e.updateLog({
            hairTrend: t,
          })
        }
      />
    </Card>
  );
}
export function LabsCard() {
  const e = useApp(),
    [t, l] = useState(false),
    s = [...e.labs].sort((e, t) => t.date.localeCompare(e.date)),
    r = s.filter(outOfRange);
  return (
    <Card>
      <H2>Lab results</H2>
      {0 === s.length ? (
        <EmptyState
          title="No results yet"
          text="Add numbers from your lab report. Anything outside your lab's range goes on your visit summary."
        />
      ) : null}
      {s.map((t) => (
        <PartW lab={t} onRemove={() => e.removeLab(t.id)} key={t.id} />
      ))}
      {r.length ? (
        <Body
          style={{
            fontSize: 14,
          }}
        >
          {r.map((e) => e.name).join(', ')} {r.length > 1 ? 'are' : 'is'}
          {
            " outside your lab's range. It's added to your visit summary so you can ask your doctor."
          }
        </Body>
      ) : null}
      <SoftButton label="Add a lab result" onPress={() => l(true)} />
      <C
        visible={t}
        onClose={() => l(false)}
        onSave={(t) => {
          (e.addLab(t), l(false));
        }}
      />
    </Card>
  );
}
export function QuizCard() {
  const [e, t] = useState(null);
  return (
    <Card>
      <Text
        style={{
          fontFamily: fonts.bold,
          fontSize: 12,
          letterSpacing: 1.2,
          textTransform: 'uppercase',
          color: '#A2577A',
        }}
      >
        Learn · 1 minute
      </Text>
      <H2>{QUIZ.question}</H2>
      {QUIZ.options.map((o, l) => {
        const s = null != e && o.correct,
          r = e === l && !o.correct;
        return (
          <Pressable
            onPress={() => t(l)}
            accessibilityRole="button"
            accessibilityState={{
              selected: e === l,
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              minHeight: 50,
              padding: 12,
              borderRadius: 16,
              borderWidth: s || r ? 1.5 : 1,
              borderColor: s ? colors.green : r ? colors.rose : '#EBDDE2',
              backgroundColor: s ? colors.greenSoft : r ? colors.roseSoft : '#FFFFFF',
            }}
            key={l}
          >
            <Text
              style={{
                flex: 1,
                fontFamily: fonts.medium,
                fontSize: 14,
                lineHeight: 19,
                color: colors.ink,
              }}
            >
              {o.text}
            </Text>
            {s ? (
              <Tick />
            ) : r ? (
              <Text
                style={{
                  fontFamily: fonts.extrabold,
                  color: colors.rose,
                }}
              >
                ✕
              </Text>
            ) : null}
          </Pressable>
        );
      })}
      {null != e ? (
        <View
          style={{
            padding: 12,
            borderRadius: 14,
            backgroundColor: colors.greenSoft,
          }}
        >
          <Text
            style={{
              fontFamily: fonts.medium,
              fontSize: 13.5,
              lineHeight: 20,
              color: '#23573F',
            }}
          >
            {QUIZ.options[e].correct ? 'Exactly. ' : 'Close! '}
            {QUIZ.explain}
          </Text>
        </View>
      ) : null}
    </Card>
  );
}
export function Plate() {
  return (
    <Svg
      width={140}
      height={140}
      viewBox="0 0 150 150"
      accessibilityLabel="Balanced plate: half vegetables, a quarter protein, a quarter whole grains"
    >
      <Circle cx={75} cy={75} r={72} fill="#FFFFFF" stroke="#E2D8E0" strokeWidth={2} />
      <G>
        <Path d="M75 75 L75 15 A60 60 0 0 0 75 135 Z" fill="#CFE3D6" />
        <Path d="M75 75 L75 15 A60 60 0 0 1 135 75 Z" fill="#F5C9D4" />
        <Path d="M75 75 L135 75 A60 60 0 0 1 75 135 Z" fill="#F3E3B5" />
        <Path d="M75 15 V135 M75 75 H135" stroke="#FFFFFF" strokeWidth={3} />
      </G>
    </Svg>
  );
}
const F = ['', 'Very mild', 'Mild', 'Moderate', 'Severe', 'Very severe'];
function PartW({ lab: e, onRemove: t }) {
  const o = Math.max(1.3 * e.high, 1.1 * e.value) - Math.min(0.6 * e.low, 0.9 * e.value),
    l = Math.min(0.6 * e.low, 0.9 * e.value),
    s = (e) => `${Math.max(0, Math.min(100, ((e - l) / o) * 100))}%`,
    r = outOfRange(e);
  return (
    <View
      style={{
        gap: 6,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <Body
          style={{
            color: colors.ink,
            fontSize: 14,
          }}
        >
          {e.name}
        </Body>
        <Strong
          style={{
            fontSize: 14,
            color: r ? colors.danger : colors.ink,
          }}
        >
          {e.value} {e.unit}
        </Strong>
      </View>
      <View
        style={{
          height: 10,
          borderRadius: 5,
          backgroundColor: '#F3EAEE',
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: s(e.low),
            width: ((e.high - e.low) / o) * 100 + '%',
            borderRadius: 5,
            backgroundColor: '#F4C9D6',
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: -4,
            left: s(e.value),
            marginLeft: -9,
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: '#F4F1F5',
            borderWidth: 1,
            borderColor: colors.chromeEdge,
          }}
        />
      </View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <Small>
          {"Lab's range "}
          {e.low}–{e.high}
          {' \xb7 '}
          {fmtShort(e.date)}
        </Small>
        <Pressable
          onPress={t}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${e.name}`}
          hitSlop={10}
        >
          <Small
            style={{
              color: colors.roseText,
              fontFamily: fonts.bold,
            }}
          >
            Remove
          </Small>
        </Pressable>
      </View>
    </View>
  );
}
function C({ visible: e, onClose: t, onSave: l }) {
  const [s, n] = useState({
      name: '',
      value: '',
      unit: '',
      low: '',
      high: '',
    }),
    i = (e) => Number(e.replace(',', '.')),
    a = s.name.trim() && !isNaN(i(s.value)) && s.value && s.low && s.high && i(s.low) < i(s.high),
    u = (e, t, o = false, l = 1) => (
      <View
        style={{
          flex: l,
          gap: 4,
        }}
      >
        <Small
          style={{
            fontFamily: fonts.semibold,
            color: colors.soft,
          }}
        >
          {t}
        </Small>
        <TextInput
          accessibilityLabel={t}
          value={s[e]}
          onChangeText={(t) =>
            n({
              ...s,
              [e]: t,
            })
          }
          keyboardType={o ? 'decimal-pad' : 'default'}
          style={styles.input}
        />
      </View>
    );
  return (
    <Modal visible={e} transparent={true} animationType="slide" onRequestClose={t}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <H2
            style={{
              fontSize: 20,
            }}
          >
            Add a lab result
          </H2>
          <Small>
            Copy the numbers exactly as printed on your report, including your lab's reference
            range.
          </Small>
          <ChipRow
            options={['Fasting glucose', 'TSH', 'Vitamin D', 'Haemoglobin', 'HbA1c']}
            selected={[s.name]}
            onToggle={(e) =>
              n({
                ...s,
                name: e,
              })
            }
          />
          {u('name', 'Test name')}
          <View
            style={{
              flexDirection: 'row',
              gap: 10,
            }}
          >
            {u('value', 'Your result', true)}
            {u('unit', 'Unit')}
          </View>
          <View
            style={{
              flexDirection: 'row',
              gap: 10,
            }}
          >
            {u('low', 'Range from', true)}
            {u('high', 'Range to', true)}
          </View>
          <ChromeButton
            label="Save result"
            disabled={!a}
            onPress={() => {
              (l({
                name: s.name.trim(),
                value: i(s.value),
                unit: s.unit.trim(),
                low: i(s.low),
                high: i(s.high),
                date: today(),
              }),
                n({
                  name: '',
                  value: '',
                  unit: '',
                  low: '',
                  high: '',
                }));
            }}
          />
          <GhostButton label="Cancel" color={colors.soft} onPress={t} />
        </View>
      </View>
    </Modal>
  );
}
export function RoundBtn({ label: e, a11y: t, onPress: o }) {
  return (
    <Pressable
      onPress={o}
      accessibilityRole="button"
      accessibilityLabel={t}
      style={{
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F4F1F5',
        borderWidth: 1,
        borderColor: '#C9C0CB',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          fontFamily: fonts.medium,
          fontSize: 20,
          color: colors.ink,
        }}
      >
        {e}
      </Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  glassBtn: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    justifyContent: 'center',
  },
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
    paddingBottom: 36,
    gap: 12,
  },
  input: {
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFE2E7',
    paddingHorizontal: 14,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
  },
});

// Feature D (lab winner: Fisher's exact test + Benjamini-Hochberg). Shows a pattern only once there are
// enough complete logged cycles and it passes the correction. Days she didn't log are never counted as "no".
export function PatternsCard() {
  const e = useApp(),
    starts = e.periods.map((p) => p.start),
    { days, completeCycles } = observationsFrom(e.logs, starts, LOW_MOOD),
    res = testPatterns(days, completeCycles),
    shown = res.filter((r) => r.shown),
    need = MODEL_CONSTANTS.feature_d.min_cycles_cramps.value;
  return (
    <Card>
      <H2>Patterns in your logs</H2>
      {shown.length ? (
        shown.map((r) => (
          <Body key={r.symptom} style={{ fontSize: 14 }}>
            {PATTERN_TEXT[r.symptom]}
          </Body>
        ))
      ) : (
        <Body style={{ fontSize: 14 }}>
          {completeCycles < need
            ? `Once you've logged ${need} full cycles, I'll look for symptoms that tend to come at the same point in your cycle. So far: ${completeCycles}.`
            : 'No clear patterns yet. I only mention one when your logs show it clearly, and I keep checking as you log.'}
        </Body>
      )}
      {shown.length ? (
        <Small style={{ fontSize: 13 }}>
          {`From ${completeCycles} cycles you logged. This describes your logs, not a diagnosis.`}
        </Small>
      ) : null}
    </Card>
  );
}
