import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { Card } from '@/components/Card';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function SignupScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const router = useRouter();
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (user) {
    router.replace('/');
    return null;
  }

  const handleSignup = async () => {
    const e = email.trim();
    const p = password;
    setError('');
    setSuccess('');
    if (!e || !p) {
      setError('Email and password are required.');
      return;
    }
    if (p.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signUp({ email: e, password: p });
      if (err) {
        setError(err.message || 'Sign up failed.');
        return;
      }
      setSuccess('Check your email for the confirmation link.');
      setTimeout(() => router.replace('/login'), 2000);
    } catch (err) {
      setError((err as Error).message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: c.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.box}>
          <View style={styles.logoBlock}>
            <Text style={[styles.title, { color: c.text }]}>Create account</Text>
            <Text style={[styles.subtitle, { color: c.textSecondary }]}>Start tracking your habits</Text>
          </View>
          <Card style={styles.card}>
            {error ? (
              <View style={[styles.errorBox, { backgroundColor: c.errorBg, borderColor: c.error }]}>
                <Text style={[styles.errorText, { color: c.error }]}>{error}</Text>
              </View>
            ) : null}
            {success ? (
              <View style={[styles.successBox, { backgroundColor: c.successBg, borderColor: c.success }]}>
                <Text style={[styles.successText, { color: c.success }]}>{success}</Text>
              </View>
            ) : null}
            <TextInput
              style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.background }]}
              placeholder="Email"
              placeholderTextColor={c.textSecondary}
              value={email}
              onChangeText={(t) => { setEmail(t); setError(''); }}
              autoCapitalize="none"
              keyboardType="email-address"
              editable={!loading}
            />
            <TextInput
              style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.background }]}
              placeholder="Password (min 6 characters)"
              placeholderTextColor={c.textSecondary}
              value={password}
              onChangeText={(t) => { setPassword(t); setError(''); }}
              secureTextEntry
              editable={!loading}
            />
            <Pressable
              style={({ pressed }) => [styles.button, { backgroundColor: c.tint }, pressed && styles.buttonPressed]}
              onPress={handleSignup}
              disabled={loading}
            >
              <Text style={styles.buttonText}>{loading ? 'Creating account...' : 'Sign up'}</Text>
            </Pressable>
          </Card>
          <Link href="/login" asChild>
            <Pressable style={({ pressed }) => [pressed && { opacity: 0.8 }]}>
              <Text style={[styles.link, { color: c.tint }]}>Already have an account? Sign in</Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingVertical: 40 },
  box: { maxWidth: 380, width: '100%', alignSelf: 'center' },
  logoBlock: { alignItems: 'center', marginBottom: 28 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 16, marginTop: 6 },
  card: { marginBottom: 24 },
  errorBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  errorText: { fontSize: 14 },
  successBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  successText: { fontSize: 14 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 14,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonPressed: { opacity: 0.9 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  link: { textAlign: 'center', fontSize: 15, fontWeight: '500' },
});
