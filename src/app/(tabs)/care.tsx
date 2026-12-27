// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useApp } from '../../data/store';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Screen,
  Header,
  PlumCard,
  H2,
  Card,
  Strong,
  Small,
  Body,
  Segmented,
  ChipRow,
  Checkbox,
  ChromeButton,
  GhostButton,
} from '../../components/ui';
import { Pressable, Text, View, Modal, StyleSheet } from 'react-native';
import { fonts, colors } from '../../theme';
import { SPECIALISTS } from '../../content/index';
import { LinearGradient } from 'expo-linear-gradient';
export default function CareScreen() {
  const e = useApp(),
    s = useRouter(),
    [c, j] = useState(null),
    F = e.bookings.filter((e) => 'cancelled' !== e.status).at(-1);
  return (
    <Screen tabs>
      <Header title="Care" sub="Your visits and specialists, in one place." />
      <Pressable onPress={() => s.push('/visit-prep')} accessibilityRole="button">
        <PlumCard>
          <Text style={styles.plumEyebrow}>{F ? 'Upcoming visit' : 'Before any visit'}</Text>
          <Text style={styles.plumTitle}>
            {F ? `${F.specialist} \xb7 ${F.preferredSlot}` : 'Your visit summary'}
          </Text>
          <Text style={styles.plumText}>
            {F
              ? 'requested' === F.status
                ? 'Requested, not confirmed yet. Check here for updates.'
                : 'Confirmed.'
              : 'A one-page summary of your cycles, symptoms and labs to share with any doctor.'}
          </Text>
          <View style={styles.plumBtn}>
            <Text
              style={{
                fontFamily: fonts.bold,
                fontSize: 14,
                color: '#FFFFFF',
              }}
            >
              Open visit prep
            </Text>
          </View>
        </PlumCard>
      </Pressable>
      <View
        style={{
          gap: 12,
        }}
      >
        <H2>Specialists</H2>
        {SPECIALISTS.map((e) => (
          <Card
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
            }}
            key={e.role}
          >
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: e.tone,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.display,
                  fontSize: 17,
                  color: colors.inkStrong,
                }}
              >
                {e.initial}
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                gap: 2,
              }}
            >
              <Strong numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                {e.role}
              </Strong>
              <Small
                style={{
                  fontSize: 12.5,
                  color: colors.soft,
                }}
              >
                {'Next: '}
                {e.slots[0]}
              </Small>
            </View>
            <Pressable
              onPress={() => j(e)}
              accessibilityRole="button"
              accessibilityLabel={`Book ${e.role}`}
            >
              <LinearGradient
                colors={[...colors.chrome]}
                locations={[0, 0.48, 0.52, 1]}
                style={styles.book}
              >
                <Text
                  style={{
                    fontFamily: fonts.semibold,
                    fontSize: 14,
                    color: colors.inkStrong,
                  }}
                >
                  Book
                </Text>
              </LinearGradient>
            </Pressable>
          </Card>
        ))}
      </View>
      <Small
        style={{
          textAlign: 'center',
        }}
      >
        Times shown are examples until consultants join. Booking sends a request; it isn't a
        confirmed appointment until it shows as confirmed here.
      </Small>
      <S spec={c} onClose={() => j(null)} />
    </Screen>
  );
}
function S({ spec: e, onClose: l }) {
  const n = useApp(),
    [c, p] = useState('one-time'),
    [j, S] = useState(null),
    [F, k] = useState(true),
    [v, B] = useState(false),
    R = () => {
      (B(false), S(null), l());
    };
  return (
    <Modal visible={!!e} transparent={true} animationType="slide" onRequestClose={R}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {e && !v ? (
            <>
              <View>
                <Text style={styles.eyebrow}>Book</Text>
                <H2
                  style={{
                    fontSize: 22,
                    lineHeight: 28,
                  }}
                >
                  {e.role}
                </H2>
                <Body>Video call, about 20 minutes.</Body>
              </View>
              <Segmented
                label="Call type"
                value={c}
                onChange={p}
                options={[
                  {
                    value: 'recurring',
                    label: 'Recurring',
                  },
                  {
                    value: 'one-time',
                    label: 'One time',
                  },
                ]}
              />
              <Small
                style={{
                  color: colors.soft,
                }}
              >
                {'recurring' === c
                  ? 'Same time every 4 weeks. Change or cancel anytime.'
                  : 'A single session. Book a follow-up after if you need one.'}
              </Small>
              <Strong>Pick a time</Strong>
              <ChipRow options={[...e.slots]} selected={j ? [j] : []} onToggle={S} />
              <Checkbox value={F} onChange={k} label="Share my visit summary with the doctor" />
              <ChromeButton
                label="Request booking"
                disabled={!j}
                onPress={() => {
                  (n.requestBooking({
                    specialist: e.role,
                    callType: c,
                    preferredSlot: j,
                    shareSummary: F,
                  }),
                    B(true));
                }}
              />
              <GhostButton label="Cancel" color={colors.soft} onPress={R} />
            </>
          ) : null}
          {v ? (
            <>
              <LinearGradient
                colors={['#3A1736', '#8E4A78', '#F2A9BE']}
                start={{
                  x: 0,
                  y: 0,
                }}
                end={{
                  x: 1,
                  y: 1,
                }}
                style={styles.doneCard}
              >
                <Text
                  style={[
                    styles.plumTitle,
                    {
                      textAlign: 'center',
                    },
                  ]}
                >
                  Request sent
                </Text>
                <Text
                  style={[
                    styles.plumText,
                    {
                      textAlign: 'center',
                    },
                  ]}
                >
                  {'Your '}
                  {e?.role.toLowerCase()}
                  {" request is saved. It isn't confirmed yet; check Care for updates."}
                </Text>
              </LinearGradient>
              <ChromeButton label="Done" onPress={R} />
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  plumEyebrow: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: '#F2A9BE',
  },
  plumTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 27,
    color: '#FFFFFF',
  },
  plumText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.82)',
  },
  plumBtn: {
    alignSelf: 'flex-start',
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    justifyContent: 'center',
    marginTop: 4,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  book: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.chromeEdge,
    justifyContent: 'center',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(58,36,51,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 36,
    gap: 12,
  },
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#A2577A',
  },
  doneCard: {
    height: 170,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 20,
  },
});
