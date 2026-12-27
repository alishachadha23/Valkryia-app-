// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useApp, useToday } from '../../data/store';
import { useRouter } from 'expo-router';
import {
  Screen,
  Header,
  Bubble,
  Card,
  H2,
  Small,
  Strong,
  Body,
  ChromeButton,
} from '../../components/ui';
import { View, Pressable, Text, ScrollView } from 'react-native';
import { colors, fonts } from '../../theme';
import { Plate, QuizCard } from '../../components/TrackCards';
import { SWAPS, WEIGHT_TIPS } from '../../content/index';
const y = [
    ['breakfast', 'Breakfast'],
    ['lunch', 'Lunch'],
    ['dinner', 'Dinner'],
  ],
  j = [
    ['#CFE3D6', 'Half: vegetables', 'Sabzi, salad, greens'],
    ['#F5C9D4', 'Quarter: protein', 'Dal, paneer, eggs, chicken'],
    ['#F3E3B5', 'Quarter: whole grains', 'Millets, brown rice, roti'],
  ];
export default function NourishScreen() {
  const e = useApp(),
    p = useToday(),
    S = useRouter(),
    b = 'pcos_maybe' === e.answers?.concern || 'pcos_dx' === e.answers?.concern;
  return (
    <Screen tabs>
      <Header title="Nourish" sub="Gentle, steady eating that works with your body." />
      <Bubble
        text={
          b
            ? "There's no single \u201cPCOS diet\u201d. Balanced eating you can keep up matters most."
            : 'Balanced, regular meals help energy, mood and cycles. No strict rules needed.'
        }
      />
      <Card>
        <H2>Today</H2>
        <Small>Tap a meal if it was balanced.</Small>
        <View
          style={{
            flexDirection: 'row',
            gap: 8,
          }}
        >
          {y.map(([t, n]) => {
            const o = !!p.meals[t];
            return (
              <Pressable
                onPress={() =>
                  e.updateLog({
                    meals: {
                      ...p.meals,
                      [t]: !o,
                    },
                  })
                }
                accessibilityRole="checkbox"
                accessibilityState={{
                  checked: o,
                }}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  gap: 4,
                  paddingVertical: 12,
                  borderRadius: 16,
                  backgroundColor: o ? colors.roseSoft : '#F8F2F4',
                }}
                key={t}
              >
                <Text
                  style={{
                    fontFamily: fonts.bold,
                    fontSize: 13,
                    color: colors.ink,
                  }}
                >
                  {n}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.medium,
                    fontSize: 12,
                    color: o ? colors.roseText : colors.muted,
                  }}
                >
                  {o ? 'Balanced' : 'Log it'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>
      <Card>
        <H2>A balanced plate</H2>
        <View
          style={{
            // The legend moves under the plate when the text is too large to fit beside it.
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
          }}
        >
          <Plate />
          <View
            style={{
              flexGrow: 1,
              flexBasis: 180,
              gap: 10,
            }}
          >
            {j.map(([e, t, l]) => (
              <View
                style={{
                  flexDirection: 'row',
                  gap: 8,
                }}
                key={t}
              >
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 4,
                    backgroundColor: e,
                    marginTop: 4,
                  }}
                />
                <View
                  style={{
                    flex: 1,
                  }}
                >
                  <Strong
                    style={{
                      fontSize: 14,
                    }}
                  >
                    {t}
                  </Strong>
                  <Small>{l}</Small>
                </View>
              </View>
            ))}
          </View>
        </View>
      </Card>
      <View
        style={{
          gap: 12,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}
        >
          <H2>Gentle swaps</H2>
          <Small>Swipe</Small>
        </View>
        <ScrollView
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          snapToInterval={242}
          decelerationRate="fast"
          style={{
            marginHorizontal: -24,
          }}
          contentContainerStyle={{
            paddingHorizontal: 24,
            gap: 12,
            paddingBottom: 12,
          }}
        >
          {SWAPS.map((e) => (
            <Card
              style={{
                width: 230,
                gap: 8,
              }}
              key={e.from}
            >
              <Text
                style={{
                  fontFamily: fonts.medium,
                  fontSize: 13,
                  color: colors.muted,
                  textDecorationLine: 'line-through',
                }}
              >
                {e.from}
              </Text>
              <Strong
                style={{
                  fontSize: 16,
                }}
              >
                {e.to}
              </Strong>
              <Small
                style={{
                  fontSize: 13,
                  lineHeight: 19,
                  color: colors.soft,
                }}
              >
                {e.why}
              </Small>
            </Card>
          ))}
        </ScrollView>
      </View>
      <QuizCard />
      <Card>
        <H2>{b ? 'Weight support, without pressure' : 'Small habits that help'}</H2>
        {b ? (
          <Body
            style={{
              fontSize: 14,
            }}
          >
            Healthy habits help PCOS at any weight. If you'd like to lose weight, even around 5% can
            make cycles more regular.
          </Body>
        ) : null}
        {WEIGHT_TIPS.map((e, t) => (
          <View
            style={{
              flexDirection: 'row',
              gap: 14,
            }}
            key={e.title}
          >
            <View
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: colors.roseSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.extrabold,
                  fontSize: 13,
                  color: colors.roseText,
                }}
              >
                {t + 1}
              </Text>
            </View>
            <View
              style={{
                flex: 1,
              }}
            >
              <Strong>{e.title}</Strong>
              <Small
                style={{
                  fontSize: 13.5,
                  lineHeight: 19,
                  color: colors.soft,
                }}
              >
                {e.text}
              </Small>
            </View>
          </View>
        ))}
      </Card>
      <ChromeButton label="Talk to a nutritionist" onPress={() => S.push('/care')} />
      <Small
        style={{
          textAlign: 'center',
        }}
      >
        Based on the 2023 International Evidence-based PCOS Guideline. General guidance, not a
        personal diet plan.
      </Small>
    </Screen>
  );
}
