// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import * as expoSharing from 'expo-sharing';
import * as React from 'react';
import { useApp } from '../data/store';
import {
  cycleLengths,
  lastPeriodStart,
  symptomCounts,
  lifestyle,
  outOfRange,
  avg,
} from '../logic/insights';
import { CONCERN_REASON } from '../content/index';
import { fmtShort } from '../lib/dates';
import {
  Screen,
  Header,
  Card,
  Small,
  Body,
  Strong,
  SoftButton,
  ChromeButton,
} from '../components/ui';
import { View, Text, Pressable, TextInput, Share } from 'react-native';
import { fonts, colors } from '../theme';
import { printAsync } from 'expo-print';
var l = (expoSharing, React);
const x = [
  'Should I get blood tests or an ultrasound?',
  'Is my cycle length something to look into?',
];
export default function VisitPrepScreen() {
  const e = useApp(),
    t = e.answers,
    [j, $] = l.useState(''),
    w = e.questions.length ? e.questions : x,
    A = cycleLengths(e.periods).slice(-4),
    k = lastPeriodStart(e.periods),
    v = symptomCounts(e.logs, 90).slice(0, 5),
    C = lifestyle(e.logs, 30),
    P = e.labs.filter(outOfRange),
    z = e.bookings.filter((e) => 'cancelled' !== e.status).at(-1),
    F = [
      {
        title: 'About',
        rows: [
          ['Name', t?.name || '\u2013'],
          ['Age', t ? String(t.age) : '\u2013'],
          ['Reason for visit', t?.concern ? CONCERN_REASON[t.concern] : '\u2013'],
        ],
      },
      {
        title: 'Cycles',
        rows: [
          ['Last cycles', A.length ? A.map((e) => e.days).join(', ') + ' days' : 'Not enough data'],
          ['Average', A.length ? `${avg(A.map((e) => e.days))} days` : '\u2013'],
          ['Last period started', k ? fmtShort(k) : '\u2013'],
        ],
      },
      {
        title: 'Symptoms, last 90 days',
        rows: v.length ? v.map(([e, t]) => [e, `${t} days`]) : [['Logged', 'None yet']],
      },
      {
        title: 'Lifestyle, last 30 days',
        rows: [
          ['Sleep quality', null != C.sleep ? `about ${C.sleep}/10` : '\u2013'],
          ['Activity', `about ${C.movement} min a week`],
          ['Balanced meals logged', null != C.balanced ? `${C.balanced}%` : '\u2013'],
        ],
      },
      {
        title: 'Lab results',
        rows: e.labs.length
          ? e.labs.map((e) => [
              e.name,
              `${e.value} ${e.unit}${outOfRange(e) ? ' \xb7 outside lab range' : ''}`,
              outOfRange(e),
            ])
          : [['Added', 'None']],
      },
    ],
    O = () =>
      `<!doctype html><html><head><meta charset="utf-8"><style>\n    body{font-family:-apple-system,Roboto,sans-serif;color:#3A2433;padding:28px} h1{font-size:22px;margin:0 0 4px} .sub{color:#8C6B7E;margin:0 0 18px}\n    h2{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#A2577A;margin:18px 0 6px} table{width:100%;border-collapse:collapse}\n    td{padding:6px 0;border-bottom:1px solid #F1E4E9;font-size:13px} td:last-child{text-align:right;font-weight:700} .flag{color:#B3324F} li{font-size:13px;margin:4px 0}\n  </style></head><body><h1>Pre-consultation summary</h1><p class="sub">${z ? `${S(z.specialist)} \xb7 ${S(z.preferredSlot)}` : 'Prepared with Valkryia'}</p>\n  ${F.map((e) => `<h2>${S(e.title)}</h2><table>${e.rows.map(([e, t, o]) => `<tr><td>${S(e)}</td><td class="${o ? 'flag' : ''}">${S(t)}</td></tr>`).join('')}</table>`).join('')}\n  <h2>Questions I want to ask</h2><ul>${w.map((e) => `<li>${S(e)}</li>`).join('')}</ul></body></html>`;
  return (
    <Screen>
      <Header
        back="Care"
        eyebrow="Care"
        title="Visit prep"
        sub="A one-page summary for your appointment. You choose what to share."
      />
      <Card
        style={{
          gap: 16,
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 20,
              color: colors.inkStrong,
            }}
          >
            Pre-consultation summary
          </Text>
          <Small
            style={{
              color: colors.soft,
            }}
          >
            {z ? `${z.specialist} \xb7 ${z.preferredSlot}` : "For any doctor's visit"}
          </Small>
        </View>
        {F.map((e) => (
          <View
            style={{
              gap: 2,
            }}
            key={e.title}
          >
            <Text
              style={{
                fontFamily: fonts.bold,
                fontSize: 12,
                letterSpacing: 1,
                textTransform: 'uppercase',
                color: '#A2577A',
              }}
            >
              {e.title}
            </Text>
            {e.rows.map(([e, t, o]) => (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  gap: 12,
                  paddingVertical: 8,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.line,
                }}
                key={e}
              >
                <Body
                  style={{
                    fontSize: 14,
                  }}
                >
                  {e}
                </Body>
                <Strong
                  style={{
                    fontSize: 14,
                    color: o ? colors.danger : colors.ink,
                    flexShrink: 1,
                    textAlign: 'right',
                  }}
                >
                  {t}
                </Strong>
              </View>
            ))}
          </View>
        ))}
        {P.length ? (
          <Small
            style={{
              color: colors.soft,
            }}
          >
            Highlighted results are outside the reference range printed on your lab report.
          </Small>
        ) : null}
        <View
          style={{
            gap: 8,
          }}
        >
          <Text
            style={{
              fontFamily: fonts.bold,
              fontSize: 12,
              letterSpacing: 1,
              textTransform: 'uppercase',
              color: '#A2577A',
            }}
          >
            Questions I want to ask
          </Text>
          {w.map((t, o) => (
            <View
              style={{
                flexDirection: 'row',
                gap: 10,
                alignItems: 'flex-start',
              }}
              key={o}
            >
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  marginTop: 8,
                  backgroundColor: colors.rose,
                }}
              />
              <Body
                style={{
                  flex: 1,
                  color: colors.ink,
                  fontSize: 14.5,
                }}
              >
                {t}
              </Body>
              <Pressable
                onPress={() => e.setQuestions(w.filter((e, t) => t !== o))}
                accessibilityRole="button"
                accessibilityLabel={`Remove question: ${t}`}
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
          ))}
          <View
            style={{
              flexDirection: 'row',
              gap: 8,
            }}
          >
            <TextInput
              value={j}
              onChangeText={$}
              placeholder="Add a question"
              placeholderTextColor="#B39AA8"
              accessibilityLabel="Add a question"
              style={{
                flex: 1,
                height: 46,
                borderRadius: 14,
                backgroundColor: '#F8F2F4',
                paddingHorizontal: 14,
                fontFamily: fonts.medium,
                fontSize: 15,
                color: colors.ink,
              }}
            />
            <SoftButton
              label="Add"
              style={{
                height: 46,
              }}
              onPress={() => {
                j.trim() && (e.setQuestions([...w, j.trim()]), $(''));
              }}
            />
          </View>
        </View>
      </Card>
      <ChromeButton
        label="Share with my doctor"
        onPress={() =>
          Share.share({
            message: [
              'Pre-consultation summary' + (z ? ` for ${z.specialist}, ${z.preferredSlot}` : ''),
              ...F.flatMap((e) => [
                '',
                e.title.toUpperCase(),
                ...e.rows.map(([e, t]) => `${e}: ${t}`),
              ]),
              '',
              'QUESTIONS',
              ...w.map((e) => `\u2022 ${e}`),
              '',
              "Prepared with Valkryia from the patient's own logs.",
            ].join('\n'),
            title: 'Visit summary',
          }).catch(() => {})
        }
      />
      <SoftButton
        label="Save as PDF"
        onPress={async () =>
          printAsync({
            html: O(),
          })
        }
      />
      <Small
        style={{
          textAlign: 'center',
        }}
      >
        Nothing is shared until you tap Share.
      </Small>
    </Screen>
  );
}
const S = (e) =>
  e.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
