// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useApp, useToday } from '../../data/store';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { lastPeriodStart as lastPeriodStart2, daysSince } from '../../logic/insights';
import { buildProfile } from '../../logic/personalize';
import { SWAPS } from '../../content/index';
import { schedulePeriodHeadsUp } from '../../lib/reminders';
import {
  Screen,
  Header,
  PlumCard,
  Card,
  H2,
  GhostButton,
  Strong,
  Body,
  Small,
} from '../../components/ui';
import { greeting, today, fmtShort, toISO, daysBetween } from '../../lib/dates';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, fonts } from '../../theme';
import { DaysSinceCard, MoodCard, WaterCard, MovementCard } from '../../components/TrackCards';
import { CalendarPicker } from '../../components/CalendarPicker';
import { confidenceWords, variableCoverage } from '../../logic/models';
// "6 to 8 times in 10" from the lab's tested coverage for cycles that vary a lot (constants.feature_b)
const inTenRange = ({ min, max }) => {
  const a = Math.round(min * 10), b = Math.round(max * 10);
  return a === b ? `about ${a} times in 10` : `about ${a} to ${b} times in 10`;
};
const PHASE_LINE = {
  period: 'on your period',
  follicular: 'in your follicular phase (after your period, before ovulation)',
  ovulation: 'in the few days around ovulation',
  luteal: 'in your luteal phase (after ovulation, before your next period)',
};
const w = {
  lt12m: ['Possibly still perimenopause', 'Menopause is confirmed after 12 months with no period.'],
  '1to2y': ['Postmenopause', 'More than a year since your last period.'],
  '2to5y': ['Postmenopause', 'Two to five years since your last period.'],
  gt5y: ['Postmenopause', 'More than five years since your last period.'],
  surgical: ['Menopause after surgery or treatment', 'Your care may look a little different.'],
  unsure: ['Menopause', "Log any bleeding and we'll help you work out your stage."],
};
export default function HomeScreen() {
  const e = useApp(),
    C = useRouter(),
    k = useToday(),
    [v, L] = useState(false),
    // after a period start is logged: ask when it ended (date string of that start), or null
    [askEnd, setAskEnd] = useState(null),
    M = e.answers,
    z = M?.name?.trim() ?? '',
    H = M?.concern ?? 'track',
    A = lastPeriodStart2(e.periods) ?? M?.lastPeriodStart ?? null,
    I = daysSince(A),
    $ = M
      ? buildProfile(
          {
            ...M,
            lastPeriodStart: A,
          },
          new Date(),
          e.periods,
        )
      : null,
    // her latest period, if it has no end yet and she hasn't skipped the question: gently ask again
    // once it has been going for 2 to 14 days
    lp = [...e.periods].sort((a, b) => a.start.localeCompare(b.start)).at(-1),
    lpDays = lp ? daysBetween(lp.start, today()) : null,
    endPending = !!lp && !lp.end && !lp.endSkipped && !lp.sample && lpDays >= 2 && lpDays <= 14,
    _ = e.bookings.filter((e) => 'cancelled' !== e.status).at(-1),
    B = SWAPS[new Date().getDate() % SWAPS.length],
    D = 'pcos_maybe' === H || 'pcos_dx' === H,
    T =
      k.feelings.length +
        k.pain.length +
        k.pcos.length +
        k.sleepTags.length +
        k.cravings.length +
        k.mind.length >
        0 || !!k.flow;
  useEffect(() => {
    // First time Home opens after onboarding: ask once for notification permission.
    e.answers?.completedAt && e.session.signedIn && !e.settings.notificationsAsked && e.askNotificationsOnce();
  }, [e.session.signedIn, e.settings.notificationsAsked]);
  useEffect(() => {
    $?.cycle &&
      !$.cycle.isLate &&
      !$.cycle.isEstimate &&
      schedulePeriodHeadsUp($.cycle.nextPeriod, e.settings.periodReminder).catch(() => {});
  }, [$?.cycle?.nextPeriod?.getTime(), e.settings.periodReminder, e.settings.notificationsAsked]);
  return (
    <Screen tabs>
      <Header
        eyebrow={$?.tags.find((e) => /PCOS|Period|menopause|Menopause/.test(e)) ?? 'Valkryia'}
        title={`${greeting()}${z ? `,\n${z}` : ''}`}
        right={
          <Pressable
            onPress={() => C.push('/settings')}
            accessibilityRole="button"
            accessibilityLabel="Settings"
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: '#FFFFFF',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Svg
              width={20}
              height={20}
              viewBox="0 0 24 24"
              fill="none"
              stroke={colors.ink}
              strokeWidth={1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <Circle cx={12} cy={12} r={3} />
              <Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </Svg>
          </Pressable>
        }
      />
      {'meno' === H ? (
        <PlumCard>
          <Text
            style={{
              fontFamily: fonts.bold,
              fontSize: 14,
              color: '#F2A9BE',
            }}
          >
            Where you are
          </Text>
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 26,
              color: '#FFFFFF',
            }}
          >
            {w[M?.menoLastPeriod ?? 'unsure'][0]}
          </Text>
          <Text
            style={{
              fontFamily: fonts.medium,
              fontSize: 13.5,
              lineHeight: 20,
              color: 'rgba(255,255,255,0.8)',
            }}
          >
            {w[M?.menoLastPeriod ?? 'unsure'][1]}
          </Text>
        </PlumCard>
      ) : (
        <DaysSinceCard days={I} onLog={() => L(true)} />
      )}
      {v ? (
        <Card>
          <H2>When did your period start?</H2>
          <CalendarPicker
            value={today()}
            onChange={(t) => {
              (e.logPeriodStart(t), L(false), setAskEnd(t));
            }}
          />
          <GhostButton label="Cancel" color={colors.soft} onPress={() => L(false)} />
        </Card>
      ) : null}
      {askEnd || (endPending && !v) ? (
        <Card>
          <H2>When did it end?</H2>
          <Body style={{ fontSize: 14 }}>
            {askEnd ? 'If your period has ended' : 'If your last period has ended'}, tap the last day you bled. It helps me
            learn how long your periods usually last. You can skip this.
          </Body>
          <CalendarPicker
            value={today()}
            onChange={(t) => {
              const st = askEnd ?? lp.start;
              if (t >= st) e.setPeriodEnd(st, t);
              setAskEnd(null);
            }}
          />
          <GhostButton
            label={askEnd ? "Not yet, ask me later" : 'Not yet'}
            color={colors.soft}
            onPress={() => setAskEnd(null)}
          />
          <GhostButton
            label="Skip"
            color={colors.soft}
            onPress={() => {
              e.setPeriodEnd(askEnd ?? lp.start, null, true);
              setAskEnd(null);
            }}
          />
        </Card>
      ) : null}
      {$?.cycle && 'meno' !== H ? (
        <Card>
          <Strong>
            {$.cycle.isEstimate
              ? 'Your next period: an estimate'
              : $.cycle.isLate
              ? 'Your period is later than your usual range'
              : $.cycle.daysUntilNext <= 0
                ? 'Your period could start any day'
                : `Next period in about ${$.cycle.daysUntilNext} days (an estimate)`}
          </Strong>
          <Body
            style={{
              fontSize: 14,
            }}
          >
            {$.cycle.isEstimate
              ? `Likely between ${fmtShort(toISO($.cycle.nextEarliest))} and ${fmtShort(toISO($.cycle.nextLatest))}, most likely around ${fmtShort(toISO($.cycle.nextPeriod))}. You weren't sure when your last period started, so this is based on cycles of women like you, and it updates each day your period hasn't come. Log your period when it starts and I'll use your real dates.`
              : $.cycle.isLate
              ? `Expected around ${fmtShort(toISO($.cycle.nextPeriod))}. Cycles vary${'yes' === M?.sexuallyActive ? "; if there's any chance of pregnancy, a home test can rule it out" : ''}. If it stays late, check in with a doctor.`
              : `Most likely around ${fmtShort(toISO($.cycle.nextPeriod))}, usually somewhere between ${fmtShort(toISO($.cycle.nextEarliest))} and ${fmtShort(toISO($.cycle.nextLatest))}. ${
                  $.cycle.source === 'first-cycle'
                    ? 'This is based on women with cycles like yours until I learn yours.'
                    : $.cycle.source === 'stated-length'
                      ? 'This uses the cycle length you told me until you log a few periods.'
                      : 'This is worked out from the periods you logged.'
                }`}
          </Body>
          {!$.cycle.isEstimate && !$.cycle.isLate && $.cycle.variable ? (
            <Small style={{ fontSize: 13.5 }}>
              {`Your cycles vary quite a lot, which is common, so please treat these dates as a rough guide. In testing, windows like this held the period only ${inTenRange(variableCoverage())} for cycles that vary a lot.`}
            </Small>
          ) : null}
          {$.cycle.phaseProbability != null && PHASE_LINE[$.cycle.phase] ? (
            <Small style={{ fontSize: 13.5 }}>
              {`Today you're most likely ${PHASE_LINE[$.cycle.phase]}: ${confidenceWords($.cycle.phaseProbability)} chance, estimated from your dates.`}
            </Small>
          ) : null}
        </Card>
      ) : null}
      {'meno' === H && M?.menoLastPeriod && 'lt12m' !== M.menoLastPeriod ? (
        <Card
          style={{
            backgroundColor: '#FFF6F8',
          }}
        >
          <Strong>Good to know</Strong>
          <Body
            style={{
              fontSize: 14,
            }}
          >
            Any bleeding after 12 months without a period should be checked by a doctor. It's
            usually nothing serious, but it's important to rule things out.
          </Body>
        </Card>
      ) : null}
      <MoodCard />
      <View
        style={{
          flexDirection: 'row',
          gap: 14,
        }}
      >
        <WaterCard />
        <MovementCard />
      </View>
      <Card
        onPress={() => C.push('/daily-log')}
        label="Open today's log"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <View
          style={{
            flex: 1,
            gap: 2,
          }}
        >
          <Strong>{T ? "Today's log is saved" : 'How was today?'}</Strong>
          <Small
            style={{
              fontSize: 13.5,
            }}
          >
            {T
              ? 'Tap to add or change anything.'
              : 'Flow, pain, sleep, energy and more. About 30 seconds.'}
          </Small>
        </View>
        <Text
          style={{
            fontFamily: fonts.bold,
            color: colors.roseText,
          }}
        >
          {T ? 'Edit' : 'Log'}
        </Text>
      </Card>
      {D ? (
        <Card
          style={{
            backgroundColor: '#FFF6F8',
          }}
        >
          <H2
            style={{
              fontSize: 16,
            }}
          >
            Swap of the day
          </H2>
          <Body
            style={{
              fontSize: 14,
            }}
          >
            {B.from}
            {' \u2192 '}
            <Text
              style={{
                fontFamily: fonts.bold,
                color: colors.ink,
              }}
            >
              {B.to}
            </Text>
            {'. '}
            {B.why}
          </Body>
        </Card>
      ) : null}
      {_ ? (
        <Card
          onPress={() => C.push('/visit-prep')}
          label="Open visit prep"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <View
            style={{
              flex: 1,
              gap: 2,
            }}
          >
            <Strong>
              {_.specialist}
              {' \xb7 '}
              {_.preferredSlot}
            </Strong>
            <Small
              style={{
                fontSize: 13.5,
              }}
            >
              {'requested' === _.status
                ? 'Requested. Your summary is ready to review.'
                : 'Confirmed. Your summary is ready.'}
            </Small>
          </View>
        </Card>
      ) : null}
      {null}
      {'peri' === H || 'meno' === H ? (
        <Small
          style={{
            textAlign: 'center',
          }}
        >
          More perimenopause and menopause tools are coming soon.
        </Small>
      ) : null}
    </Screen>
  );
}
