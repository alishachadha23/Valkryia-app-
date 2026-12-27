// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { s } from './ui';
import { fonts, colors } from '../theme';
export function Stepper({ value: e, min: o, max: t, unit: b, disabled: y, onChange: h }) {
  return (
    <View
      style={[
        s.card,
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 10,
        },
      ]}
    >
      <PartF
        label="−"
        a11y="Decrease"
        disabled={y || e <= o}
        onPress={() => h(Math.max(o, e - 1))}
      />
      <Text
        accessibilityLiveRegion="polite"
        style={{
          fontFamily: fonts.medium,
          fontSize: 15,
          color: colors.muted,
          opacity: y ? 0.4 : 1,
        }}
      >
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: 48,
            color: colors.inkStrong,
          }}
        >
          {y ? '\u2013' : e}
        </Text>{' '}
        {b}
      </Text>
      <PartF
        label="+"
        a11y="Increase"
        disabled={y || e >= t}
        onPress={() => h(Math.min(t, e + 1))}
      />
    </View>
  );
}
export function OptionCard({ on: e, label: t, sub: c, onPress: f }) {
  return (
    <Pressable
      onPress={f}
      accessibilityRole="radio"
      accessibilityState={{
        checked: e,
      }}
      style={[styles.option, e && styles.optionOn]}
    >
      <View
        style={{
          flex: 1,
          gap: 2,
        }}
      >
        <Text
          style={{
            fontFamily: fonts.bold,
            fontSize: 16,
            color: colors.ink,
          }}
        >
          {t}
        </Text>
        {c ? (
          <Text
            style={{
              fontFamily: fonts.medium,
              fontSize: 13.5,
              color: colors.muted,
            }}
          >
            {c}
          </Text>
        ) : null}
      </View>
      <View style={[styles.radio, e && styles.radioOn]}>
        {e ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}
function PartF({ label: e, a11y: t, disabled: n, onPress: c }) {
  return (
    <Pressable
      onPress={c}
      disabled={n}
      accessibilityRole="button"
      accessibilityLabel={t}
      style={[
        styles.round,
        n && {
          opacity: 0.4,
        },
      ]}
    >
      <Text
        style={{
          fontSize: 26,
          color: colors.ink,
          fontFamily: fonts.medium,
        }}
      >
        {e}
      </Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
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
});
