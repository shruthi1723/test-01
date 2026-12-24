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
import { validateRegisterForm } from '../utils/validation';
import theme from '../theme/theme';

/**
 * RegisterScreen (Prompts 4, 6, 7)
 * Consistent registration flow using reusable AppTextInput and AppButton.
 */
export default function RegisterScreen({ navigation }) {
  const { register, isSubmitting, error: authError, clearError } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState({
    fullName: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  useEffect(() => {
    clearError();
    return () => clearError();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { isValid, errors } = validateRegisterForm({
    fullName,
    email,
    password,
    confirmPassword,
  });

  const handleRegister = async () => {
    setTouched({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    if (!isValid) return;

    await register({ fullName, email, password });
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
              <Ionicons name="person-add-outline" size={28} color={theme.colors.secondary} />
            </View>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>
              Start your personal, private speech practice space today.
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
              label="Full Name"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (authError) clearError();
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, fullName: true }))}
              placeholder="Your name"
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              iconName="person-outline"
              error={touched.fullName ? errors.fullName : ''}
              testID="register-name-input"
            />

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
              testID="register-email-input"
            />

            <AppTextInput
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (authError) clearError();
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              placeholder="At least 6 characters"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              iconName="lock-closed-outline"
              error={touched.password ? errors.password : ''}
              testID="register-password-input"
            />

            <AppTextInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (authError) clearError();
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
              placeholder="Re-enter your password"
              secureTextEntry
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleRegister}
              iconName="checkmark-circle-outline"
              error={touched.confirmPassword ? errors.confirmPassword : ''}
              testID="register-confirm-input"
            />

            <AppButton
              title="Register"
              onPress={handleRegister}
              disabled={!isValid}
              loading={isSubmitting}
              iconName="sparkles-outline"
              style={styles.submitButton}
              testID="register-submit-button"
            />
          </View>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => navigation.navigate('Login')}
            accessibilityRole="button"
            accessibilityLabel="Already have an account? Login"
          >
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkHighlight}>Login</Text>
            </Text>
          </TouchableOpacity>

          <Text style={styles.demoNote}>
            Note: Authentication is stored locally on this device for development. It is
            not a production server authentication system.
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
    paddingVertical: theme.spacing.lg,
    justifyContent: 'center',
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.secondaryLight,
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
    marginTop: theme.spacing.lg,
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
    marginTop: theme.spacing.sm,
    textAlign: 'center',
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    lineHeight: 17,
  },
});
