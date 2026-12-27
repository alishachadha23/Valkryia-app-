// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useApp, useToday } from '../data/store';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Screen,
  Header,
  Card,
  H2,
  Small,
  ChipRow,
  Body,
  SoftButton,
  ChromeButton,
} from '../components/ui';
import { fmtLong, today } from '../lib/dates';
import { LOG_SECTIONS, SLEEP_WORDS, PCOS_SYMPTOMS } from '../content/index';
import { View, Text, Pressable } from 'react-native';
import { isLowDay } from '../logic/insights';
import { SupportWheel } from '../components/SupportWheel';
import { colors, fonts } from '../theme';
export default function DailyLogScreen() {
  const e = useApp(),
    n = useRouter(),
    o = useToday(),
    [p, b] = useState(o),
    [j, w] = useState(false),
    C = 'pcos_maybe' === e.answers?.concern || 'pcos_dx' === e.answers?.concern,
    v = p.sleepScore ?? 6,
    P = p.stress ?? 4,
    _ = (e, t) =>
      b((s) => ({
        ...s,
        [e]: s[e].includes(t) ? s[e].filter((e) => e !== t) : [...s[e], t],
      }));
  return (
    <>
      <Screen>
        <Header back="Home" eyebrow={fmtLong(today())} title="How are you today?" />
        {LOG_SECTIONS.map((e) => {
          const t = e.multi,
            s = e.id,
            n = t ? p[s] : p[s] ? [p[s]] : [];
          return (
            <Card key={e.id}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                }}
              >
                <H2
                  style={{
                    fontSize: 17,
                  }}
                >
                  {e.title}
                </H2>
                <Small>{t ? (n.length ? `${n.length} selected` : 'Pick any') : 'Pick one'}</Small>
              </View>
              {'sleepTags' === e.id ? (
                <S
                  label="Sleep quality"
                  value={v}
                  onChange={(e) =>
                    b((t) => ({
                      ...t,
                      sleepScore: e,
                    }))
                  }
                  text={`${v}/10 \xb7 ${SLEEP_WORDS[v]}`}
                />
              ) : null}
              <ChipRow
                options={[...e.options]}
                selected={n}
                onToggle={(e) => {
                  return t
                    ? _(s, e)
                    : ((n = s),
                      (o = e),
                      b((e) => ({
                        ...e,
                        [n]: e[n] === o ? null : o,
                      })));
                  var n, o;
                }}
              />
            </Card>
          );
        })}
        {C ? (
          <Card>
            <H2
              style={{
                fontSize: 17,
              }}
            >
              PCOS symptoms
            </H2>
            <ChipRow options={PCOS_SYMPTOMS} selected={p.pcos} onToggle={(e) => _('pcos', e)} />
          </Card>
        ) : null}
        <Card>
          <H2
            style={{
              fontSize: 17,
            }}
          >
            Stress
          </H2>
          <S
            label="Stress"
            value={P}
            onChange={(e) =>
              b((t) => ({
                ...t,
                stress: e,
              }))
            }
            text={`${P}/10 \xb7 ${P <= 3 ? 'Low' : P <= 6 ? 'Moderate' : 'High'}`}
          />
          <Body
            style={{
              fontSize: 13.5,
            }}
          >
            Stress that stays high for weeks can raise cortisol, which can affect your cycle, sleep
            and cravings.
          </Body>
          {P >= 7 ? (
            <SoftButton
              label="Take a 2-minute breathing break"
              onPress={() => n.push('/breathe')}
            />
          ) : null}
        </Card>
        <ChromeButton
          label="Save today's log"
          onPress={() => {
            const t = {
              ...p,
              sleepScore: p.sleepScore ?? v,
              stress: p.stress ?? P,
            };
            (e.updateLog(t), isLowDay(t) ? w(true) : n.back());
          }}
        />
      </Screen>
      <SupportWheel
        visible={j}
        onClose={() => {
          (w(false), n.back());
        }}
      />
    </>
  );
}
function S({ label: e, value: t, onChange: s, text: i }) {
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
        <Small
          style={{
            color: colors.soft,
            fontSize: 13,
          }}
        >
          {e}
        </Small>
        <Text
          style={{
            fontFamily: fonts.bold,
            fontSize: 13.5,
            color: colors.ink,
          }}
        >
          {i}
        </Text>
      </View>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel={e}
        accessibilityValue={{
          min: 1,
          max: 10,
          now: t,
        }}
        accessibilityActions={[
          {
            name: 'increment',
          },
          {
            name: 'decrement',
          },
        ]}
        onAccessibilityAction={(e) =>
          s(Math.max(1, Math.min(10, t + ('increment' === e.nativeEvent.actionName ? 1 : -1))))
        }
        style={{
          flexDirection: 'row',
          gap: 4,
        }}
      >
        {Array.from(
          {
            length: 10,
          },
          (e, t) => t + 1,
        ).map((e) => (
          <Pressable
            onPress={() => s(e)}
            hitSlop={{
              top: 8,
              bottom: 8,
            }}
            style={{
              flex: 1,
              height: 28,
              borderRadius: 8,
              backgroundColor: e <= t ? colors.rose : '#F4EAEE',
              opacity: e <= t ? 0.4 + 0.06 * e : 1,
            }}
            key={e}
          />
        ))}
      </View>
    </View>
  );
}
