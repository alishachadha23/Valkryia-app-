// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useApp } from '../data/store';
import { useState, useRef, useEffect } from 'react';
import { sendOtp, isDemo, isTestSignIn, verifyOtp } from '../data/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { KeyboardAvoidingView, Pressable, View, Text, TextInput, StyleSheet } from 'react-native';
import { Chevron, H1, Body, ChromeButton, GhostButton, Small } from '../components/ui';
export default function SignInScreen() {
  const e = useRouter(),
    { mode: r = 'signin' } = useLocalSearchParams(),
    p = useApp(),
    [S, C] = useState('phone'),
    [F, k] = useState(''),
    [w, T] = useState(''),
    [v, B] = useState(30),
    [P, I] = useState(false),
    [D, R] = useState(null),
    z = useRef(null),
    E = F.replace(/\D/g, '');
  useEffect(() => {
    if ('code' !== S || v <= 0) return;
    const e = setTimeout(() => B((e) => e - 1), 1e3);
    return () => clearTimeout(e);
  }, [S, v]);
  const A = async () => {
    (I(true), R(null));
    const e = await sendOtp(E);
    if ((I(false), !e.ok)) return R(e.error ?? "Couldn't send the code. Try again.");
    (C('code'), T(''), B(30), setTimeout(() => z.current?.focus(), 300));
  };
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.bg,
      }}
    >
      <KeyboardAvoidingView
        behavior="padding"
        style={{
          flex: 1,
          padding: 24,
          gap: 20,
        }}
      >
        <Pressable
          onPress={() => ('code' === S ? C('phone') : e.back())}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={10}
          style={{
            width: 44,
            height: 44,
            justifyContent: 'center',
            marginLeft: -8,
          }}
        >
          <Chevron dir="left" />
        </Pressable>
        {'phone' === S ? (
          <>
            <View
              style={{
                gap: 8,
              }}
            >
              <H1
                style={{
                  fontSize: 32,
                  lineHeight: 36,
                }}
              >
                {'create' === r ? 'Save your space' : 'Welcome back'}
              </H1>
              <Body>
                {'create' === r
                  ? 'Add your phone number so your answers and logs are kept safe. '
                  : ''}
                We'll send you a 6-digit code.
              </Body>
            </View>
            <View
              style={{
                gap: 8,
              }}
            >
              <Text nativeID="lbl-phone" style={styles.label}>
                Phone number
              </Text>
              <View style={styles.phoneBox}>
                <Text style={styles.prefix}>+91</Text>
                <TextInput
                  accessibilityLabelledBy="lbl-phone"
                  value={F}
                  onChangeText={(e) => k(e.replace(/[^\d ]/g, '').slice(0, 11))}
                  keyboardType="number-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  placeholder="98765 43210"
                  placeholderTextColor="#B39AA8"
                  style={styles.phoneInput}
                  autoFocus={true}
                />
              </View>
            </View>
            {D ? <Text style={styles.error}>{D}</Text> : null}
            <ChromeButton label="Send code" disabled={10 !== E.length} loading={P} onPress={A} />
            {'create' !== r ? (
              <GhostButton
                label="New here? Create an account"
                onPress={() => e.replace('/onboarding')}
              />
            ) : null}
          </>
        ) : (
          <>
            <View
              style={{
                gap: 8,
              }}
            >
              <H1>Enter the 6-digit code</H1>
              <Body>
                {isTestSignIn
                  ? `Test build: no SMS is sent to +91 ••••• •${E.slice(-4)}. Any 6 digits sign in.`
                  : `Sent to +91 ••••• •${E.slice(-4)}.${isDemo ? ' (Demo mode: any 6 digits work.)' : ''}`}
              </Body>
            </View>
            <Pressable
              onPress={() => z.current?.focus()}
              accessibilityRole="none"
              style={{
                flexDirection: 'row',
                gap: 8,
              }}
            >
              {Array.from(
                {
                  length: 6,
                },
                (e, t) => (
                  <View style={[styles.box, t === w.length && styles.boxNow]} key={t}>
                    <Text style={styles.boxText}>{w[t] ?? ''}</Text>
                  </View>
                ),
              )}
              <TextInput
                ref={z}
                value={w}
                onChangeText={(e) => T(e.replace(/\D/g, '').slice(0, 6))}
                keyboardType="number-pad"
                autoComplete="sms-otp"
                textContentType="oneTimeCode"
                maxLength={6}
                accessibilityLabel="6-digit code"
                style={styles.hiddenInput}
              />
            </Pressable>
            {D ? <Text style={styles.error}>{D}</Text> : null}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Small
                style={{
                  fontSize: 14,
                }}
              >
                {v > 0 ? `Didn't get it? You can resend in ${v}s.` : "Didn't get it?"}
              </Small>
              {v <= 0 ? (
                <GhostButton
                  label="Resend code"
                  onPress={A}
                  style={{
                    paddingHorizontal: 4,
                  }}
                />
              ) : null}
            </View>
            <ChromeButton
              label="Verify"
              disabled={6 !== w.length}
              loading={P}
              onPress={async () => {
                (I(true), R(null));
                const t = await verifyOtp(E, w);
                if (!t.ok || !t.userId) return (I(false), R(t.error ?? "That code didn't work."));
                (await p.signedIn(`+91${E}`, t.userId), I(false), e.replace('/'));
              }}
            />
          </>
        )}
        <View
          style={{
            flex: 1,
          }}
        />
        <Small
          style={{
            textAlign: 'center',
          }}
        >
          By continuing you agree to our Terms and Privacy Policy.
        </Small>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.soft,
  },
  phoneBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 58,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFE2E7',
    overflow: 'hidden',
  },
  prefix: {
    paddingLeft: 18,
    paddingRight: 14,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.ink,
    borderRightWidth: 1,
    borderRightColor: colors.line,
    lineHeight: 56,
  },
  phoneInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 16,
    fontFamily: fonts.medium,
    fontSize: 18,
    letterSpacing: 0.5,
    color: colors.ink,
  },
  box: {
    flex: 1,
    height: 58,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFE2E7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxNow: {
    borderColor: colors.rose,
    borderWidth: 2,
  },
  boxText: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.inkStrong,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  error: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.danger,
  },
});
