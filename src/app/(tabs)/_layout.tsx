// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import Svg, { Path, Circle } from 'react-native-svg';
import { colors, fonts } from '../../theme';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT, TAB_BAR_GAP } from '../../components/ui';
var e;
const l = {
    home: (t) => <Path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" stroke={t} />,
    track: (t) => <Path d="M4 19V9M10 19V5M16 19v-7M22 19H2" stroke={t} />,
    nourish: (t) => (
      <>
        <Path d="M4 12h16a8 8 0 0 1-16 0z" stroke={t} />
        <Path d="M9 8c0-2 1.5-3 3-4M14 8c0-1.5 1-2.5 2-3" stroke={t} />
      </>
    ),
    care: (t) => (
      <>
        <Circle cx="9" cy="8" r="3.2" stroke={t} />
        <Path d="M3 19c.8-3.2 3.2-5 6-5s5.2 1.8 6 5M17 7v6M14 10h6" stroke={t} />
      </>
    ),
  },
  h = (t) =>
    function ({ color: e }) {
      return (
        <Svg
          width={22}
          height={22}
          viewBox="0 0 24 24"
          fill="none"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {l[t]('string' == typeof e ? e : colors.inkStrong)}
        </Svg>
      );
    };
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      // The bar floats above the navigation buttons; don't add the inset again inside it.
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.inkStrong,
        tabBarInactiveTintColor: '#9A7E8F',
        tabBarActiveBackgroundColor: 'transparent',
        tabBarLabelStyle: {
          fontFamily: fonts.bold,
          fontSize: 12,
        },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          // Sits above Android's navigation buttons.
          bottom: TAB_BAR_GAP + insets.bottom,
          marginHorizontal: 16,
          height: TAB_BAR_HEIGHT,
          paddingTop: 8,
          paddingBottom: 8,
          borderRadius: 34,
          borderTopWidth: 0,
          backgroundColor: 'rgba(255,255,255,0.96)',
          shadowColor: '#3A2433',
          shadowOpacity: 0.1,
          shadowRadius: 20,
          shadowOffset: {
            width: 0,
            height: 10,
          },
          elevation: 8,
        },
        sceneStyle: {
          backgroundColor: colors.bg,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: h('home'),
        }}
      />
      <Tabs.Screen
        name="track"
        options={{
          title: 'Track',
          tabBarIcon: h('track'),
        }}
      />
      <Tabs.Screen
        name="nourish"
        options={{
          title: 'Nourish',
          tabBarIcon: h('nourish'),
        }}
      />
      <Tabs.Screen
        name="care"
        options={{
          title: 'Care',
          tabBarIcon: h('care'),
        }}
      />
    </Tabs>
  );
}
