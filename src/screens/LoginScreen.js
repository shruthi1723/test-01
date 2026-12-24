import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm } from '../utils/validation';
import theme from '../theme/theme';

/**
 * LoginScreen (Prompts 3, 6, 7)
 * Keyboard-friendly, accessible login screen with live validation
 * and local AsyncStorage authentication.
 */
export default function LoginScreen({ navigation }) {
  const { login, isSubmitting, error: authError, clearError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });

  useEffect(() => {
    clearError();
    return () => clearError();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { isValid, errors } = validateLoginForm({ email, password });

  const handleLogin = async () => {
    setTouched({ email: true, password: true });
    if (!isValid) return;
    await login({ email, password });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerBlock}>
            <View style={styles.iconCircle}>
              <Ionicons name="log-in-outline" size={28} color={theme.colors.primary} />
            </View>
            <Text style={styles.title}>Sign in to FluentSteps</Text>
            <Text style={styles.subtitle}>
              Pick up right where you left off at your own comfortable pace.
            </Text>
          </View>

          <View style={styles.card}>
            {authError ? (
              <View style={styles.authErrorBox} accessibilityLiveRegion="polite">
                <Ionicons name="alert-circle" size={18} color={theme.colors.danger} />
                <Text style={styles.authErrorText}>{authError}</Text>
              </View>
            ) : null}

            <AppTextInput
              label="Email Address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (authError) clearError();
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              iconName="mail-outline"
              error={touched.email ? errors.email : ''}
              testID="login-email-input"
            />

            <AppTextInput
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (authError) clearError();
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              placeholder="Enter your password"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              iconName="lock-closed-outline"
              error={touched.password ? errors.password : ''}
              testID="login-password-input"
            />

            <AppButton
              title="Login"
              onPress={handleLogin}
              disabled={!isValid}
              loading={isSubmitting}
              iconName="arrow-forward"
              iconPosition="right"
              style={styles.submitButton}
              testID="login-submit-button"
            />
          </View>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => navigation.navigate('Register')}
            accessibilityRole="button"
            accessibilityLabel="New here? Register"
          >
            <Text style={styles.linkText}>
              New here? <Text style={styles.linkHighlight}>Register</Text>
            </Text>
          </TouchableOpacity>

          <Text style={styles.demoNote}>
            Local demo mode: accounts are saved only on this device using AsyncStorage.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.xxl,
    paddingVertical: theme.spacing.xl,
    justifyContent: 'center',
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxl,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: theme.fontSizes.sm + 1,
    color: theme.colors.mutedText,
    textAlign: 'center',
    lineHeight: theme.lineHeights.tight + 2,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  authErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.dangerLight,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  authErrorText: {
    flex: 1,
    color: theme.colors.danger,
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.medium,
  },
  submitButton: {
    marginTop: theme.spacing.sm,
  },
  linkRow: {
    marginTop: theme.spacing.xl,
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  linkText: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  linkHighlight: {
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
  },
  demoNote: {
    marginTop: theme.spacing.md,
    textAlign: 'center',
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    lineHeight: 18,
  },
});
