// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useApp } from '../data/store';
import { Redirect } from 'expo-router';
export default function AppIndex() {
  const { session: o, answers: c } = useApp();
  return o.signedIn && c?.completedAt ? (
    <Redirect href="/home" />
  ) : o.signedIn ? (
    <Redirect href="/onboarding" />
  ) : (
    <Redirect href="/welcome" />
  );
}
