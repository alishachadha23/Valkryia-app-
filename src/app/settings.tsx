// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useApp } from '../data/store';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { View, Text, Share, Alert, Modal, TextInput, StyleSheet, AppState, Linking } from 'react-native';
import { REMINDER_KEYS, ALL_REMINDERS_OFF, notificationsAllowed, askForNotifications } from '../lib/reminders';
import {
  Small,
  Toggle,
  Screen,
  Header,
  Card,
  GhostButton,
  SectionCard,
  Row,
  ChromeButton,
  H2,
  Body,
} from '../components/ui';
import { fonts, colors } from '../theme';
import { CONCERN_LABEL } from '../content/index';
export default function SettingsScreen() {
  const e = useApp(),
    r = useRouter(),
    c = e.settings,
    x = e.answers,
    [w, C] = useState(null),
    [R, v] = useState(false),
    [k, F] = useState(false),
    [P, A] = useState(null),
    // null until checked. When Android blocks notifications, every reminder shows as off.
    [notifOk, setNotifOk] = useState(null),
    isReminder = (t) => REMINDER_KEYS.includes(t),
    T = (t, l, s, o = false) => (
      <View style={[styles.toggleRow, !o && styles.line]}>
        <View
          style={{
            flex: 1,
            gap: 2,
          }}
        >
          <Text style={styles.rowTitle}>{l}</Text>
          <Small>{s}</Small>
        </View>
        <Toggle
          label={l}
          value={isReminder(t) && notifOk === false ? false : !!c[t]}
          onChange={async (l) => {
            if (l && isReminder(t)) {
              const ok = await askForNotifications().catch(() => false);
              setNotifOk(ok);
              if (!ok) {
                Alert.alert(
                  'Notifications are off',
                  'To get reminders, allow notifications for Valkryia in your phone settings.',
                  [{ text: 'Not now', style: 'cancel' }, { text: 'Open settings', onPress: () => Linking.openSettings() }],
                );
                return;
              }
            }
            e.updateSettings({
              [t]: l,
              ...(isReminder(t) ? { notificationsAsked: true } : {}),
            });
          }}
        />
      </View>
    );
  useEffect(() => {
    const check = () =>
      notificationsAllowed()
        .then((ok) => {
          setNotifOk(ok);
          // After she has been asked, keep the saved settings in line with what Android allows.
          !ok && c.notificationsAsked && REMINDER_KEYS.some((k) => c[k]) && e.updateSettings(ALL_REMINDERS_OFF);
        })
        .catch(() => {});
    check();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => sub.remove();
  }, [c.notificationsAsked]);
  return (
    <Screen>
      <Header back="Home" title="Settings" />
      <Card
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <View style={styles.avatar}>
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 24,
              color: colors.roseText,
            }}
          >
            {(x?.name || '?').slice(0, 1).toUpperCase()}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            gap: 2,
          }}
        >
          <Text
            style={{
              fontFamily: fonts.bold,
              fontSize: 17,
              color: colors.ink,
            }}
          >
            {x?.name || 'Your name'}
          </Text>
          <Small
            numberOfLines={1}
            style={{
              fontSize: 13.5,
              color: colors.soft,
            }}
          >
            {[
              x?.city,
              e.session.phone
                ? `+91 \u2022\u2022\u2022\u2022\u2022 ${e.session.phone.slice(-4)}`
                : null,
            ]
              .filter(Boolean)
              .join(' \xb7 ')}
          </Small>
        </View>
        <GhostButton label="Edit" onPress={() => C('profile')} />
      </Card>
      <SectionCard title="My focus">
        <Row
          label="Main focus"
          value={x?.concern ? CONCERN_LABEL[x.concern] : '\u2013'}
          onPress={() => r.push('/onboarding')}
        />
        <Row
          label="Cycle length"
          value={x?.cycleLength ? `About ${x.cycleLength} days` : 'Not sure'}
          onPress={() => r.push('/onboarding')}
        />
        <Row
          label="Supplement name"
          value={c.supplementName || 'Not set'}
          onPress={() => C('supplement')}
          last={true}
        />
      </SectionCard>
      <SectionCard title="Reminders">
        {T('logReminder', 'Daily check-in reminder', '8:30 pm, a gentle nudge to log')}
        {T('periodReminder', 'Period predictions', 'A heads-up 2 days before')}
        {T('supplementReminder', 'Supplement reminder', 'Each morning at 9:00 am')}
        {T('waterReminder', 'Water nudges', 'Three times a day', true)}
      </SectionCard>
      <SectionCard title="Privacy and data">
        {T('personalise', 'Personalise with my health data', 'Tailors tips and insights to you')}
        {c.personalise ? null : (
          <View style={styles.warn}>
            <Text style={styles.warnText}>
              Without this, Valkryia still tracks your cycle but can't personalise tips or insights.
            </Text>
          </View>
        )}
        {T('shareWithDoctors', 'Share summaries with my doctors', 'Only when you book a consult')}
        {T(
          'usageAnalytics',
          'Help improve Valkryia',
          'Anonymous usage data, never your health logs',
        )}
        <Row
          label="Download my data"
          value="JSON"
          onPress={() => {
            const t = JSON.stringify(
              {
                profile: x,
                logs: e.logs,
                periods: e.periods,
                labs: e.labs,
                bookings: e.bookings,
                settings: c,
                exportedAt: new Date().toISOString(),
              },
              null,
              2,
            );
            Share.share({
              title: 'My Valkryia data',
              message: t,
            }).catch(() => {});
          }}
        />
        <Row
          label="Privacy policy"
          onPress={() =>
            Alert.alert('Privacy policy', 'Link your published privacy policy here before launch.')
          }
          last={true}
        />
      </SectionCard>
      <SectionCard title="App">
        {T('reduceMotion', 'Reduce motion', 'Calmer screens with fewer animations')}
        <Row
          label="Help and support"
          onPress={() => Alert.alert('Help', 'Add your support email or WhatsApp number here.')}
        />
        <Row
          label="Terms of service"
          onPress={() => Alert.alert('Terms', 'Link your published terms here before launch.')}
          last={true}
        />
      </SectionCard>
      {__DEV__ || e.session.demo ? (
      <SectionCard title="Developer">
        {e.session.demo ? (
          <Row label="Load sample data" value="90 days" onPress={() => e.loadSampleData()} />
        ) : null}
        {/* Replays the welcome screens and onboarding. Nothing is deleted: onboarding opens with her saved
            answers, and finishing it goes back to Home with every log and period kept. */}
        <Row label="Show welcome screens again" onPress={() => r.replace('/welcome')} />
        <Row label="Mode" value={e.session.demo ? 'Demo (no server)' : 'Supabase'} last={true} />
      </SectionCard>
      ) : null}
      <ChromeButton
        label="Sign out"
        onPress={() => {
          const t = async () => {
            (await e.signOut(), r.replace('/welcome'));
          };
          t();
        }}
      />
      <GhostButton label="Delete my account" color={colors.danger} onPress={() => v(true)} />
      <Small
        style={{
          textAlign: 'center',
        }}
      >
        Valkryia · version 1.0 (beta)
      </Small>
      <PartJ kind={w} onClose={() => C(null)} />
      <Modal visible={R} transparent={true} animationType="fade" onRequestClose={() => v(false)}>
        <View style={styles.center}>
          <View style={styles.dialog} accessibilityViewIsModal={true}>
            <H2
              style={{
                fontSize: 22,
                lineHeight: 28,
                textAlign: 'center',
              }}
            >
              Delete your account?
            </H2>
            <Body
              style={{
                textAlign: 'center',
              }}
            >
              This permanently deletes your profile, logs, lab results and visit summaries. It can't
              be undone. You can download your data first.
            </Body>
            {P ? (
              <Text
                style={{
                  fontFamily: fonts.semibold,
                  color: colors.danger,
                  textAlign: 'center',
                }}
              >
                {P}
              </Text>
            ) : null}
            <ChromeButton
              label={k ? 'Deleting\u2026' : 'Delete permanently'}
              loading={k}
              onPress={async () => {
                (F(true), A(null));
                const t = await e.deleteAccount();
                if ((F(false), !t.ok))
                  return A(t.error ?? 'Something went wrong. Please try again.');
                (v(false), r.replace('/welcome'));
              }}
            />
            <GhostButton label="Keep my account" color={colors.ink} onPress={() => v(false)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
function PartJ({ kind: e, onClose: t }) {
  const s = useApp(),
    n = s.answers,
    [r, a] = useState(n?.name ?? ''),
    [h, x] = useState(n?.city ?? ''),
    [j, w] = useState(s.settings.supplementName);
  return (
    <Modal visible={!!e} transparent={true} animationType="slide" onRequestClose={t}>
      <View
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          backgroundColor: 'rgba(58,36,51,0.35)',
        }}
      >
        <View
          style={{
            backgroundColor: colors.bg,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            padding: 24,
            paddingBottom: 36,
            gap: 12,
          }}
        >
          <H2
            style={{
              fontSize: 20,
            }}
          >
            {'profile' === e ? 'Edit profile' : 'Your supplement'}
          </H2>
          {'profile' === e ? (
            <>
              <TextInput
                accessibilityLabel="Name"
                value={r}
                onChangeText={a}
                placeholder="Name"
                style={styles.input}
              />
              <TextInput
                accessibilityLabel="City"
                value={h}
                onChangeText={x}
                placeholder="City"
                style={styles.input}
              />
            </>
          ) : (
            <>
              <TextInput
                accessibilityLabel="Supplement name"
                value={j}
                onChangeText={w}
                placeholder="As written on your prescription"
                style={styles.input}
              />
              <Small>
                Only add what your doctor has prescribed. Valkryia doesn't suggest doses.
              </Small>
            </>
          )}
          <ChromeButton
            label="Save"
            onPress={() => {
              ('profile' === e &&
                n &&
                s.setAnswers({
                  ...n,
                  name: r.trim() || n.name,
                  city: h.trim() || n.city,
                }),
                'supplement' === e &&
                  s.updateSettings({
                    supplementName: j.trim(),
                    supplementReminder: !!j.trim() && s.settings.supplementReminder,
                  }),
                t());
            }}
          />
          <GhostButton label="Cancel" color={colors.soft} onPress={t} />
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.roseSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  line: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowTitle: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.ink,
  },
  warn: {
    marginVertical: 8,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#FFF4E5',
  },
  warnText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: '#6B4A12',
  },
  center: {
    flex: 1,
    backgroundColor: 'rgba(58,36,51,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  dialog: {
    alignSelf: 'stretch',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    gap: 12,
  },
  input: {
    height: 52,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFE2E7',
    paddingHorizontal: 16,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
  },
});
