// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { View, ScrollView, Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { space, colors, fonts, shadow, radius } from '../theme';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
// Screens never draw under Android's navigation buttons. Tab screens (tabs) scroll under the
// floating tab bar, so they get the tab bar's height plus the navigation inset as bottom padding.
export const TAB_BAR_HEIGHT = 68;
export const TAB_BAR_GAP = 16;
export function Screen({ children: e, scroll: o = true, padBottom: l = 40, style: n, tabs: tb = false }) {
  const insets = useSafeAreaInsets();
  const bottom = tb ? TAB_BAR_HEIGHT + TAB_BAR_GAP + insets.bottom + 24 : l;
  const c = (
    <View
      style={[
        {
          paddingHorizontal: space.xl,
          paddingTop: 8,
          paddingBottom: bottom,
          gap: space.lg,
        },
        n,
      ]}
    >
      {e}
    </View>
  );
  return (
    <LinearGradient
      colors={[colors.bgTop, colors.bg]}
      locations={[0, 0.35]}
      style={{
        flex: 1,
      }}
    >
      <SafeAreaView
        style={{
          flex: 1,
        }}
        edges={tb ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom']}
      >
        {o ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentInsetAdjustmentBehavior="automatic"
            showsVerticalScrollIndicator={false}
          >
            {c}
          </ScrollView>
        ) : (
          c
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}
export function Card({ children: e, style: t, onPress: o, label: l }) {
  return o ? (
    <Pressable
      onPress={o}
      accessibilityRole="button"
      accessibilityLabel={l}
      style={({ pressed: e }) => [
        O.card,
        t,
        e && {
          opacity: 0.85,
        },
      ]}
    >
      {e}
    </Pressable>
  ) : (
    <View style={[O.card, t]}>{e}</View>
  );
}
export function PlumCard({ children: e, style: o }) {
  return (
    <LinearGradient
      colors={[...colors.plum]}
      start={{
        x: 1,
        y: 0,
      }}
      end={{
        x: 0,
        y: 1,
      }}
      style={[O.plum, o]}
    >
      {e}
    </LinearGradient>
  );
}
export function Header({ title: e, eyebrow: t, sub: l, right: s, back: c }) {
  const h = useRouter();
  return (
    <View
      style={{
        gap: 6,
      }}
    >
      {c ? (
        <Pressable
          onPress={() => (h.canGoBack() ? h.back() : h.replace('/home'))}
          accessibilityRole="button"
          accessibilityLabel={`Back to ${c}`}
          hitSlop={10}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            height: 44,
            alignSelf: 'flex-start',
            marginLeft: -6,
          }}
        >
          <Chevron dir="left" />
          <Text
            style={{
              fontFamily: fonts.semibold,
              fontSize: 15,
              color: colors.ink,
            }}
          >
            {c}
          </Text>
        </Pressable>
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <View
          style={{
            flex: 1,
            gap: 6,
          }}
        >
          {t ? <Eyebrow>{t}</Eyebrow> : null}
          <H1>{e}</H1>
          {l ? <Body>{l}</Body> : null}
        </View>
        {s}
      </View>
    </View>
  );
}
export function ChromeButton({ label: e, onPress: o, disabled: s, loading: c, style: f, icon: h }) {
  return (
    <Pressable
      onPress={o}
      disabled={s || c}
      accessibilityRole="button"
      accessibilityState={{
        disabled: !!s,
      }}
      style={({ pressed: e }) => [
        {
          opacity: s ? 0.45 : e ? 0.9 : 1,
        },
        f,
      ]}
    >
      <LinearGradient
        colors={[...colors.chrome]}
        locations={[0, 0.48, 0.52, 1]}
        style={[O.chrome, !s && shadow]}
      >
        {c ? (
          <ActivityIndicator color={colors.inkStrong} />
        ) : (
          <>
            <Text style={O.chromeText}>{e}</Text>
            {'arrow' === h ? <Arrow /> : null}
          </>
        )}
      </LinearGradient>
    </Pressable>
  );
}
export function GhostButton({ label: e, onPress: t, color: o = colors.roseText, style: l }) {
  return (
    <Pressable
      onPress={t}
      accessibilityRole="button"
      hitSlop={6}
      style={[
        {
          minHeight: 44,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 12,
        },
        l,
      ]}
    >
      <Text
        style={{
          fontFamily: fonts.bold,
          fontSize: 15,
          color: o,
        }}
      >
        {e}
      </Text>
    </Pressable>
  );
}
export function SoftButton({ label: e, onPress: t, style: o }) {
  return (
    <Pressable
      onPress={t}
      accessibilityRole="button"
      style={({ pressed: e }) => [
        {
          height: 48,
          borderRadius: 24,
          backgroundColor: colors.roseSoft,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 16,
          opacity: e ? 0.85 : 1,
        },
        o,
      ]}
    >
      <Text
        style={{
          fontFamily: fonts.bold,
          fontSize: 15,
          color: colors.roseText,
        }}
      >
        {e}
      </Text>
    </Pressable>
  );
}
export function ChipRow({ options: e, selected: t, onToggle: o }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
      }}
    >
      {e.map((e) => (
        <Chip label={e} on={t.includes(e)} onPress={() => o(e)} key={e} />
      ))}
    </View>
  );
}
export function Segmented({ options: e, value: o, onChange: l, label: s }) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={s} style={O.seg}>
      {e.map((e) => {
        const s = e.value === o;
        return (
          <Pressable
            onPress={() => l(e.value)}
            accessibilityRole="tab"
            accessibilityState={{
              selected: s,
            }}
            style={{
              flex: 1,
            }}
            key={e.value}
          >
            {s ? (
              <LinearGradient
                colors={[...colors.chrome]}
                locations={[0, 0.48, 0.52, 1]}
                style={[O.segItem, O.segOn]}
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                  style={[
                    O.segText,
                    {
                      fontFamily: fonts.bold,
                      color: colors.inkStrong,
                    },
                  ]}
                >
                  {e.label}
                </Text>
              </LinearGradient>
            ) : (
              <View style={O.segItem}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={O.segText}>
                  {e.label}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
export function Toggle({ value: e, onChange: o, label: l }) {
  return (
    <Pressable
      onPress={() => o(!e)}
      accessibilityRole="switch"
      accessibilityState={{
        checked: e,
      }}
      accessibilityLabel={l}
      hitSlop={8}
    >
      <LinearGradient
        colors={e ? ['#E98CA9', colors.rose] : ['#E7DCE1', '#E7DCE1']}
        start={{
          x: 0,
          y: 0,
        }}
        end={{
          x: 1,
          y: 0,
        }}
        style={O.toggle}
      >
        <LinearGradient
          colors={[...colors.chrome]}
          locations={[0, 0.48, 0.52, 1]}
          style={[
            O.knob,
            {
              left: e ? 23 : 3,
            },
          ]}
        />
      </LinearGradient>
    </Pressable>
  );
}
export function Checkbox({ value: e, onChange: t, label: o }) {
  return (
    <Pressable
      onPress={() => t(!e)}
      accessibilityRole="checkbox"
      accessibilityState={{
        checked: e,
      }}
      style={[
        O.card,
        {
          flexDirection: 'row',
          gap: 12,
          alignItems: 'flex-start',
          padding: 16,
        },
      ]}
    >
      <View
        style={[
          O.box,
          e && {
            backgroundColor: colors.rose,
            borderColor: colors.rose,
          },
        ]}
      >
        {e ? <Tick color="#FFFFFF" size={14} /> : null}
      </View>
      <Text
        style={[
          styles.body,
          {
            flex: 1,
            color: colors.ink,
          },
        ]}
      >
        {o}
      </Text>
    </Pressable>
  );
}
export function Row({ label: e, value: t, onPress: o, danger: l, last: s, right: c }) {
  return (
    <Pressable
      onPress={o}
      disabled={!o && !c}
      accessibilityRole={o ? 'button' : undefined}
      style={[O.row, !s && O.rowLine]}
    >
      <Text
        style={{
          flex: 1,
          fontFamily: fonts.semibold,
          fontSize: 15,
          color: l ? colors.danger : colors.ink,
        }}
      >
        {e}
      </Text>
      {t ? (
        <Text
          style={{
            fontFamily: fonts.medium,
            fontSize: 14,
            color: colors.muted,
          }}
        >
          {t}
        </Text>
      ) : null}
      {c ?? (o && !l ? <Chevron /> : null)}
    </Pressable>
  );
}
export function SectionCard({ title: e, children: t }) {
  return (
    <View
      style={{
        gap: 10,
      }}
    >
      <Eyebrow
        style={{
          paddingLeft: 4,
        }}
      >
        {e}
      </Eyebrow>
      <View
        style={[
          O.card,
          {
            paddingVertical: 4,
            paddingHorizontal: 16,
            gap: 0,
          },
        ]}
      >
        {t}
      </View>
    </View>
  );
}
export function Bubble({ text: e }) {
  return (
    <View
      style={[
        O.card,
        {
          borderTopLeftRadius: 6,
          paddingVertical: 14,
        },
      ]}
    >
      <Text
        style={[
          styles.body,
          {
            color: colors.ink,
          },
        ]}
      >
        {e}
      </Text>
    </View>
  );
}
export function EmptyState({ title: e, text: t }) {
  return (
    <View
      style={{
        padding: 18,
        borderRadius: radius.md,
        backgroundColor: '#F8F2F4',
        gap: 4,
      }}
    >
      <Strong>{e}</Strong>
      <Body>{t}</Body>
    </View>
  );
}
const H1 = ({ style: e, ...t }) => (
    <Text accessibilityRole="header" {...t} style={[styles.h1, e]} />
  ),
  H2 = ({ style: e, ...t }) => <Text accessibilityRole="header" {...t} style={[styles.h2, e]} />,
  Body = ({ style: e, ...t }) => <Text {...t} style={[styles.body, e]} />,
  Small = ({ style: e, ...t }) => <Text {...t} style={[styles.small, e]} />,
  Eyebrow = ({ style: e, ...t }) => <Text {...t} style={[styles.eyebrow, e]} />,
  Strong = ({ style: e, ...t }) => <Text {...t} style={[styles.strong, e]} />,
  styles = StyleSheet.create({
    h1: {
      fontFamily: fonts.display,
      fontSize: 30,
      lineHeight: 34,
      color: colors.inkStrong,
      letterSpacing: -0.5,
    },
    h2: {
      fontFamily: fonts.display,
      fontSize: 18,
      lineHeight: 23,
      color: colors.inkStrong,
      letterSpacing: -0.2,
    },
    body: {
      fontFamily: fonts.medium,
      fontSize: 15,
      lineHeight: 22,
      color: colors.soft,
    },
    small: {
      fontFamily: fonts.medium,
      fontSize: 12.5,
      lineHeight: 17,
      color: colors.muted,
    },
    eyebrow: {
      fontFamily: fonts.bold,
      fontSize: 12,
      letterSpacing: 1.4,
      textTransform: 'uppercase',
      color: '#A2577A',
    },
    strong: {
      fontFamily: fonts.bold,
      fontSize: 15,
      lineHeight: 21,
      color: colors.ink,
    },
  });
export function Chip({ label: e, on: t, onPress: o }) {
  return (
    <Pressable
      onPress={o}
      accessibilityRole="button"
      accessibilityState={{
        selected: !!t,
      }}
      style={[O.chip, t && O.chipOn]}
    >
      <Text style={[O.chipText, t && O.chipTextOn]}>{e}</Text>
    </Pressable>
  );
}
const Arrow = ({ color: e = colors.inkStrong }) => (
    <Svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke={e}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  ),
  Chevron = ({ dir: e = 'right', color: t = colors.faint }) => (
    <Svg
      width={'left' === e ? 22 : 16}
      height={'left' === e ? 22 : 16}
      viewBox="0 0 24 24"
      fill="none"
      stroke={'left' === e ? colors.ink : t}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d={'left' === e ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </Svg>
  ),
  Tick = ({ color: e = colors.green, size: t = 18 }) => (
    <Svg
      width={t}
      height={t}
      viewBox="0 0 24 24"
      fill="none"
      stroke={e}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  ),
  O = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.lg,
      gap: space.md,
      ...shadow,
    },
    plum: {
      borderRadius: radius.lg,
      padding: 18,
      gap: 8,
    },
    chrome: {
      height: 56,
      borderRadius: 28,
      borderWidth: 1,
      borderColor: colors.chromeEdge,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingHorizontal: 20,
    },
    chromeText: {
      fontFamily: fonts.semibold,
      fontSize: 16.5,
      color: colors.inkStrong,
    },
    chip: {
      minHeight: 38,
      paddingHorizontal: 13,
      borderRadius: 19,
      borderWidth: 1,
      borderColor: '#EAD6DD',
      backgroundColor: '#FFFFFF',
      justifyContent: 'center',
    },
    chipOn: {
      borderColor: colors.rose,
      backgroundColor: colors.roseSoft,
    },
    chipText: {
      fontFamily: fonts.medium,
      fontSize: 13.5,
      color: colors.ink,
    },
    chipTextOn: {
      fontFamily: fonts.bold,
      color: colors.roseText,
    },
    seg: {
      flexDirection: 'row',
      padding: 4,
      borderRadius: 24,
      backgroundColor: colors.segBg,
    },
    segItem: {
      height: 38,
      borderRadius: 19,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 6,
    },
    segOn: {
      borderWidth: 1,
      borderColor: colors.chromeEdge,
    },
    segText: {
      fontFamily: fonts.medium,
      fontSize: 13.5,
      color: colors.soft,
    },
    toggle: {
      width: 52,
      height: 32,
      borderRadius: 16,
    },
    knob: {
      position: 'absolute',
      top: 3,
      width: 26,
      height: 26,
      borderRadius: 13,
    },
    box: {
      width: 22,
      height: 22,
      borderRadius: 7,
      borderWidth: 1.5,
      borderColor: '#CDBFC7',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    },
    row: {
      minHeight: 54,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 8,
    },
    rowLine: {
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
    },
  });
export { H1, H2, Body, Small, Eyebrow, Strong, Arrow, Chevron, Tick, O as s };
