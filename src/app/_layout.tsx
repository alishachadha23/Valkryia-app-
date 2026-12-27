// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useApp, AppStoreProvider } from '../data/store';
import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { hideAsync, preventAutoHideAsync } from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { colors } from '../theme';
import { SafeAreaProvider } from 'react-native-safe-area-context';
function S() {
  const { hydrated: s } = useApp(),
    [S] = useFonts({
      BricolageGrotesque_600SemiBold: require('../../assets/fonts/BricolageGrotesque_600SemiBold.ttf'),
      BricolageGrotesque_700Bold: require('../../assets/fonts/BricolageGrotesque_700Bold.ttf'),
      Manrope_400Regular: require('../../assets/fonts/Manrope_400Regular.ttf'),
      Manrope_500Medium: require('../../assets/fonts/Manrope_500Medium.ttf'),
      Manrope_600SemiBold: require('../../assets/fonts/Manrope_600SemiBold.ttf'),
      Manrope_700Bold: require('../../assets/fonts/Manrope_700Bold.ttf'),
      Manrope_800ExtraBold: require('../../assets/fonts/Manrope_800ExtraBold.ttf'),
    }),
    f = s && S;
  return (
    useEffect(() => {
      f && hideAsync().catch(() => {});
    }, [f]),
    f ? (
      <>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors.bg,
            },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen
            name="welcome"
            options={{
              animation: 'fade',
            }}
          />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="sign-in" />
          <Stack.Screen
            name="(tabs)"
            options={{
              animation: 'fade',
            }}
          />
          <Stack.Screen
            name="daily-log"
            options={{
              presentation: 'modal',
            }}
          />
          <Stack.Screen name="breathe" />
          <Stack.Screen name="visit-prep" />
          <Stack.Screen name="settings" />
        </Stack>
      </>
    ) : null
  );
}
export default function AppLayout() {
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <S />
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
preventAutoHideAsync().catch(() => {});
