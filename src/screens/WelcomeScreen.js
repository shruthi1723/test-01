import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import FriendlyIllustration from '../components/FriendlyIllustration';
import theme from '../theme/theme';

/**
 * WelcomeScreen (Prompt 2)
 * Friendly, accessible landing screen introducing FluentSteps.
 */
export default function WelcomeScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const illustrationSize = Math.min(230, Math.max(170, width * 0.54));

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandSection}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>Speech Practice Companion</Text>
          </View>
          <Text style={styles.appName}>FluentSteps</Text>
          <Text style={styles.tagline}>
            Speak at Your Own Pace. Grow Your Confidence.
          </Text>
        </View>

        <View style={styles.illustrationSection}>
          <FriendlyIllustration size={illustrationSize} />
        </View>

        <View style={styles.introCard}>
          <Text style={styles.introTitle}>A calm space for everyday speaking</Text>
          <Text style={styles.introText}>
            FluentSteps helps you practise paced reading, gentle easy-onset starts,
            slow-speech exercises, and real-life speaking moments without timers that
            pressure you or harsh grading.
          </Text>
        </View>

        <View style={styles.actionsSection}>
          <AppButton
            title="Login"
            onPress={() => navigation.navigate('Login')}
            iconName="log-in-outline"
            style={styles.loginButton}
          />
          <AppButton
            title="Register"
            variant="outline"
            onPress={() => navigation.navigate('Register')}
            iconName="person-add-outline"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.xxl,
    paddingVertical: theme.spacing.xl,
    justifyContent: 'space-between',
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  brandSection: {
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  pill: {
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.borderRadius.round,
    marginBottom: theme.spacing.md,
  },
  pillText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.primaryDark,
    letterSpacing: 0.4,
  },
  appName: {
    fontSize: theme.fontSizes.hero + 2,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  tagline: {
    fontSize: theme.fontSizes.md + 1,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.primaryDark,
    textAlign: 'center',
    lineHeight: theme.lineHeights.normal,
    paddingHorizontal: theme.spacing.sm,
  },
  illustrationSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: theme.spacing.xxl,
  },
  introCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    marginBottom: theme.spacing.xxl,
    ...theme.shadows.soft,
  },
  introTitle: {
    fontSize: theme.fontSizes.md + 1,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs + 2,
    textAlign: 'center',
  },
  introText: {
    fontSize: theme.fontSizes.sm + 1,
    color: theme.colors.textSecondary,
    lineHeight: theme.lineHeights.normal - 1,
    textAlign: 'center',
  },
  actionsSection: {
    width: '100%',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  loginButton: {
    marginBottom: 0,
  },
});
