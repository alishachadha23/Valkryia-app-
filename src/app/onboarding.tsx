// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useRouter } from 'expo-router';
import { useApp } from '../data/store';
import { useState, useMemo } from 'react';
import { emptyAnswers } from '../logic/answers';
import { visibleSteps, isStepValid, progress, pruneHidden } from '../logic/engine';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import {
  KeyboardAvoidingView,
  View,
  Pressable,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
} from 'react-native';
import {
  Chevron,
  Bubble,
  ChromeButton,
  Eyebrow,
  H1,
  Body,
  Small,
  ChipRow,
  Checkbox,
} from '../components/ui';
import { Stepper, OptionCard } from '../components/Stepper';
import { CONCERNS } from '../logic/schema';
import { CalendarPicker } from '../components/CalendarPicker';
const S = ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Hyderabad'],
  F = {
    track: "We'll learn your rhythm and gently let you know what's coming.",
    pcos_maybe:
      "We'll track the signs together and help you prepare for a doctor when you're ready.",
    pcos_dx: "We'll help you keep an eye on symptoms, energy and cycles, one day at a time.",
    peri: "Cycles can get unpredictable now. We'll help you make sense of the changes.",
    meno: "Sleep, mood, hot flashes and everything in between: we're here for it.",
    other: 'Thanks for telling us. Your space will be shaped around what matters to you.',
  };
export default function OnboardingScreen() {
  const e = useRouter(),
    a = useApp(),
    [c, p] = useState(() => a.answers ?? emptyAnswers()),
    [y, j] = useState('intro'),
    S = useMemo(() => visibleSteps(c), [c]),
    F = Math.max(
      0,
      S.findIndex((e) => e.id === y),
    ),
    v = S[F],
    H = isStepValid(v, c),
    { current: P, total: B } = progress(c, v.id);
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.bg,
      }}
    >
      <KeyboardAvoidingView
        // Android draws edge to edge, so the window no longer shrinks for the keyboard: pad instead,
        // which keeps Continue just above the keyboard on every step.
        behavior="padding"
        style={{
          flex: 1,
        }}
      >
        {v.counts ? (
          <View style={styles.top}>
            <Pressable
              onPress={() => (F > 0 ? j(S[F - 1].id) : e.back())}
              accessibilityRole="button"
              accessibilityLabel="Back"
              hitSlop={10}
              style={styles.backBtn}
            >
              <Chevron dir="left" />
            </Pressable>
            <View accessibilityLabel={`Step ${P} of ${B}`} style={styles.dots}>
              {Array.from(
                {
                  length: B,
                },
                (e, t) => (
                  <View
                    style={[styles.dot, t + 1 < P && styles.dotDone, t + 1 === P && styles.dotNow]}
                    key={t}
                  />
                ),
              )}
            </View>
            <Text style={styles.count}>
              {P}
              {' of '}
              {B}
            </Text>
          </View>
        ) : null}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            padding: 24,
            paddingTop: v.counts ? 12 : 60,
            gap: 18,
            flexGrow: 1,
          }}
        >
          {'intro' !== v.kind && 'done' !== v.kind ? <Bubble text={v.prompt(c)} /> : null}
          <T
            step={v}
            a={c}
            set={(e) =>
              p((t) => ({
                ...t,
                ...e,
              }))
            }
          />
        </ScrollView>
        <View
          style={{
            padding: 24,
            paddingTop: 8,
          }}
        >
          {'done' === v.kind ? (
            <ChromeButton
              label={a.session.signedIn ? 'Go to my home' : 'Create my account'}
              icon="arrow"
              onPress={() => {
                (a.setAnswers(
                  pruneHidden({
                    ...c,
                    completedAt: new Date().toISOString(),
                  }),
                ),
                  a.session.signedIn
                    ? e.replace('/home')
                    : e.push({
                        pathname: '/sign-in',
                        params: {
                          mode: 'create',
                        },
                      }));
              }}
            />
          ) : (
            <ChromeButton
              label={
                'intro' === v.kind
                  ? "Let's begin"
                  : 'consent' === v.kind
                    ? 'Create my space'
                    : 'Continue'
              }
              icon="arrow"
              disabled={!H}
              onPress={() => {
                H && F < S.length - 1 && j(S[F + 1].id);
              }}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
function T({ step: e, a: t, set: n }) {
  switch (e.kind) {
    case 'intro':
      return (
        <View
          style={{
            gap: 12,
            flex: 1,
            justifyContent: 'center',
          }}
        >
          <Eyebrow>Welcome to Valkryia</Eyebrow>
          <H1
            style={{
              fontSize: 38,
              lineHeight: 42,
            }}
          >
            {e.title}
          </H1>
          <Body
            style={{
              fontSize: 16,
              lineHeight: 24,
            }}
          >
            {e.prompt(t)}
          </Body>
        </View>
      );
    case 'text':
      return (
        <View
          style={{
            gap: 12,
          }}
        >
          <H1 nativeID="lbl-name">{e.title}</H1>
          <TextInput
            accessibilityLabelledBy="lbl-name"
            value={t.name}
            onChangeText={(e) =>
              n({
                name: e,
              })
            }
            placeholder="First name is fine"
            placeholderTextColor="#B39AA8"
            autoComplete="given-name"
            autoFocus={true}
            style={styles.input}
          />
          <Small>{e.help}</Small>
        </View>
      );
    case 'age':
      return (
        <View
          style={{
            gap: 12,
          }}
        >
          <H1>{e.title}</H1>
          <Stepper
            value={t.age}
            min={e.min}
            max={e.max}
            unit="years"
            onChange={(e) =>
              n({
                age: e,
              })
            }
          />
          <Small>{e.help}</Small>
        </View>
      );
    case 'city':
      return (
        <View
          style={{
            gap: 12,
          }}
        >
          <H1 nativeID="lbl-city">{e.title}</H1>
          <TextInput
            accessibilityLabelledBy="lbl-city"
            value={t.city}
            onChangeText={(e) =>
              n({
                city: e,
              })
            }
            placeholder="e.g. New Delhi"
            placeholderTextColor="#B39AA8"
            autoComplete="postal-address-locality"
            style={styles.input}
          />
          <ChipRow
            options={S}
            selected={[t.city]}
            onToggle={(e) =>
              n({
                city: e,
              })
            }
          />
          <Small>{e.help}</Small>
        </View>
      );
    case 'concern':
      return (
        <View
          style={{
            gap: 8,
          }}
        >
          {CONCERNS.map((e) => (
            <OptionCard
              on={t.concern === e.value}
              label={e.label}
              sub={e.sub}
              onPress={() =>
                n({
                  concern: e.value,
                })
              }
              key={e.value}
            />
          ))}
          {'other' === t.concern ? (
            <TextInput
              accessibilityLabel="Tell us more"
              value={t.otherText}
              onChangeText={(e) =>
                n({
                  otherText: e,
                })
              }
              placeholder="Tell us a little more…"
              placeholderTextColor="#B39AA8"
              style={[
                styles.input,
                {
                  height: 52,
                  fontSize: 16,
                },
              ]}
            />
          ) : null}
        </View>
      );
    case 'date':
      return (
        <View
          style={{
            gap: 12,
          }}
        >
          <H1>{e.title}</H1>
          {t.lastPeriodUnknown ? null : (
            <CalendarPicker
              value={t.lastPeriodStart}
              onChange={(e) =>
                n({
                  lastPeriodStart: e,
                  lastPeriodUnknown: false,
                })
              }
            />
          )}
          <ChipRow
            options={["I don't remember"]}
            selected={t.lastPeriodUnknown ? ["I don't remember"] : []}
            onToggle={() =>
              n({
                lastPeriodUnknown: !t.lastPeriodUnknown,
                lastPeriodStart: null,
              })
            }
          />
          <Small>{e.help}</Small>
        </View>
      );
    case 'stepper': {
      const o = e.field,
        l = null == t[o],
        i = 'cycleLength' === o ? 28 : 5;
      return (
        <View
          style={{
            gap: 12,
          }}
        >
          <H1
            style={{
              fontSize: 26,
              lineHeight: 30,
            }}
          >
            {e.title}
          </H1>
          <Stepper
            value={t[o] ?? i}
            min={e.min}
            max={e.max}
            unit={e.unit}
            disabled={l}
            onChange={(e) =>
              n({
                [o]: e,
              })
            }
          />
          <ChipRow
            options={['Not sure']}
            selected={l ? ['Not sure'] : []}
            onToggle={() =>
              n({
                [o]: l ? i : null,
              })
            }
          />
          {e.help ? <Small>{e.help}</Small> : null}
        </View>
      );
    }
    case 'choice': {
      const o = e.field;
      return (
        <View
          style={{
            gap: 8,
          }}
        >
          <H1
            style={{
              fontSize: 24,
              lineHeight: 29,
            }}
          >
            {e.title}
          </H1>
          {e.options.map((e) => (
            <OptionCard
              on={t[o] === e.value}
              label={e.label}
              sub={e.sub}
              onPress={() =>
                n({
                  [o]: e.value,
                })
              }
              key={e.value}
            />
          ))}
          {e.help ? <Small>{e.help}</Small> : null}
        </View>
      );
    }
    case 'consent':
      return (
        <View
          style={{
            gap: 12,
          }}
        >
          <H1>{e.title}</H1>
          <Checkbox
            value={t.consentTerms}
            onChange={(e) =>
              n({
                consentTerms: e,
              })
            }
            label="I agree to the Terms of Service and Privacy Policy."
          />
          <Checkbox
            value={t.consentData}
            onChange={(e) =>
              n({
                consentData: e,
              })
            }
            label="I consent to Valkryia processing my health data to personalise my experience."
          />
          <Small>You can withdraw consent or delete your data anytime in Settings.</Small>
        </View>
      );
    case 'done': {
      const e = CONCERNS.find((e) => e.value === t.concern);
      return (
        <View
          style={{
            gap: 14,
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <H1
            style={{
              textAlign: 'center',
              fontSize: 34,
              lineHeight: 38,
            }}
          >
            You're all set{t.name.trim() ? `, ${t.name.trim()}` : ''}.
          </H1>
          <Body
            style={{
              textAlign: 'center',
              fontSize: 16,
              lineHeight: 24,
            }}
          >
            {t.concern ? F[t.concern] : ''}
          </Body>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {[`${t.age} years`, t.city, 'other' === e?.value ? 'Something else' : e?.label]
              .filter(Boolean)
              .map((e) => (
                <View style={styles.tag} key={e}>
                  <Text style={styles.tagText}>{e}</Text>
                </View>
              ))}
          </View>
        </View>
      );
    }
  }
}
const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 28,
    borderBottomWidth: 0,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#DCD3DE',
  },
  dotDone: {
    backgroundColor: colors.rose,
  },
  dotNow: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#E36E93',
    borderWidth: 3,
    borderColor: '#F9D3DF',
  },
  count: {
    minWidth: 44,
    textAlign: 'right',
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.muted,
    paddingRight: 8,
  },
  input: {
    height: 58,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.ink,
    borderWidth: 1,
    borderColor: '#EFE2E7',
  },
  round: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F1F5',
    borderWidth: 1,
    borderColor: '#C9C0CB',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFE2E7',
  },
  optionOn: {
    borderColor: colors.rose,
    borderWidth: 1.5,
    backgroundColor: '#FFF7F9',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#CDBFC7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: {
    borderColor: colors.rose,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.rose,
  },
  tag: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBDDE2',
    justifyContent: 'center',
  },
  tagText: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    color: colors.ink,
  },
});
