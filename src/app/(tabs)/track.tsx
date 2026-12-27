// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useApp } from '../../data/store';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { lifestyle } from '../../logic/insights';
import { Screen, Header, Segmented, Bubble, ChromeButton } from '../../components/ui';
import {
  CycleBarsCard,
  MoodGaugeCard,
  SymptomGridCard,
  HairFallCard,
  SupplementCard,
  LabsCard,
  PatternsCard,
} from '../../components/TrackCards';
export default function TrackScreen() {
  const p = useApp(),
    y = useRouter(),
    [b, j] = useState('cycle'),
    x = 'pcos_maybe' === p.answers?.concern || 'pcos_dx' === p.answers?.concern,
    h = lifestyle(p.logs, 14);
  return (
    <Screen tabs>
      <Header title="Track" sub="Notice patterns over time, gently." />
      <Segmented
        label="Track sections"
        value={b}
        onChange={j}
        options={[
          {
            value: 'cycle',
            label: 'Cycle',
          },
          {
            value: 'mood',
            label: 'Mood',
          },
          {
            value: 'symptoms',
            label: 'Symptoms',
          },
          {
            value: 'body',
            label: 'Body',
          },
        ]}
      />
      {'cycle' === b ? <CycleBarsCard /> : null}
      {'mood' === b ? (
        <>
          <MoodGaugeCard />
          {null != h.sleep ? (
            <Bubble
              text={
                h.sleep <= 5
                  ? 'Your sleep has been on the low side lately. Low moods often follow short nights, so an earlier wind-down might help.'
                  : 'Your sleep has been fairly steady. Nice work keeping that up.'
              }
            />
          ) : null}
        </>
      ) : null}
      {'symptoms' === b ? (
        <>
          <PatternsCard />
          <SymptomGridCard />
          <ChromeButton label="Log today's symptoms" onPress={() => y.push('/daily-log')} />
        </>
      ) : null}
      {'body' === b ? (
        <>
          {x ? <HairFallCard /> : null}
          <SupplementCard />
          <LabsCard />
        </>
      ) : null}
    </Screen>
  );
}
