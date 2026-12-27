// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { today, parseISO, toISO } from '../lib/dates';
import { useState, useMemo } from 'react';
import { View, Pressable, Text } from 'react-native';
import { Chevron } from './ui';
import { fonts, colors } from '../theme';
export function CalendarPicker({ value: e, onChange: h }) {
  const f = today(),
    [y, b] = useState(() => {
      const t = parseISO(e ?? f);
      return new Date(t.getFullYear(), t.getMonth(), 1);
    }),
    F = useMemo(() => {
      const e = (new Date(y.getFullYear(), y.getMonth(), 1).getDay() + 6) % 7,
        t = new Date(y.getFullYear(), y.getMonth() + 1, 0).getDate();
      return [
        ...Array(e).fill(null),
        ...Array.from(
          {
            length: t,
          },
          (e, t) => toISO(new Date(y.getFullYear(), y.getMonth(), t + 1)),
        ),
      ];
    }, [y]),
    x = new Date(y.getFullYear(), y.getMonth() + 1, 1) <= parseISO(f),
    j = y.toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 22,
        padding: 14,
        gap: 8,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          hitSlop={10}
          onPress={() => b(new Date(y.getFullYear(), y.getMonth() - 1, 1))}
          style={{
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Chevron dir="left" />
        </Pressable>
        <Text
          style={{
            fontFamily: fonts.bold,
            fontSize: 15,
            color: colors.ink,
          }}
        >
          {j}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          disabled={!x}
          hitSlop={10}
          onPress={() => b(new Date(y.getFullYear(), y.getMonth() + 1, 1))}
          style={{
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: x ? 1 : 0.3,
          }}
        >
          <Chevron color={colors.ink} />
        </Pressable>
      </View>
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        {u.map((e, t) => (
          <Text
            style={{
              flex: 1,
              textAlign: 'center',
              fontFamily: fonts.semibold,
              fontSize: 12,
              color: colors.muted,
            }}
            key={t}
          >
            {e}
          </Text>
        ))}
      </View>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
        }}
      >
        {F.map((t, c) => {
          if (!t)
            return (
              <View
                style={{
                  width: '14.285714285714286%',
                  height: 42,
                }}
                key={`b${c}`}
              />
            );
          const u = t > f,
            y = t === e,
            b = t === f;
          return (
            <Pressable
              disabled={u}
              onPress={() => h(t)}
              accessibilityRole="button"
              accessibilityState={{
                selected: y,
                disabled: u,
              }}
              accessibilityLabel={parseISO(t).toDateString()}
              style={{
                width: '14.285714285714286%',
                height: 42,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              key={t}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: y ? colors.rose : 'transparent',
                  borderWidth: b && !y ? 1.5 : 0,
                  borderColor: colors.blush,
                }}
              >
                <Text
                  style={{
                    fontFamily: y ? fonts.bold : fonts.medium,
                    fontSize: 14,
                    color: y ? '#FFFFFF' : u ? '#D8CBD2' : colors.ink,
                  }}
                >
                  {parseISO(t).getDate()}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
const u = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
