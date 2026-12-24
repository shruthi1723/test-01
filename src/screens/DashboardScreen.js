import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { usePractice } from '../context/PracticeContext';
import PracticeCard from '../components/PracticeCard';
import theme from '../theme/theme';

function formatTodayDate() {
  try {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  } catch (_err) {
    return new Date().toDateString();
  }
}

const DASHBOARD_CARDS = [
  {
    key: 'paced_reading',
    route: 'PacedReading',
    title: 'Paced Reading',
    description: 'Read calm passages sentence by sentence at your own adjustable speed.',
    duration: '5–8 min',
    iconName: 'book-outline',
    backgroundColor: theme.colors.pacedReading,
    accentColor: theme.colors.pacedReadingAccent,
  },
  {
    key: 'easy_onset',
    route: 'EasyOnset',
    title: 'Easy-Onset Practice',
    description: 'Practise soft, relaxed word starts with gentle breathing guidance.',
    duration: '4–6 min',
    iconName: 'leaf-outline',
    backgroundColor: theme.colors.easyOnset,
    accentColor: theme.colors.easyOnsetAccent,
  },
  {
    key: 'slow_speech',
    route: 'SlowSpeech',
    title: 'Slow-Speech Practice',
    description: 'Follow visual pacing cues through words, short phrases, and sentences.',
    duration: '5–7 min',
    iconName: 'speedometer-outline',
    backgroundColor: theme.colors.slowSpeech,
    accentColor: theme.colors.slowSpeechAccent,
  },
  {
    key: 'phone_call',
    route: 'PhoneCallPractice',
    title: 'Phone-Call Practice',
    description: 'Rehearse greetings and everyday call situations with confidence.',
    duration: '5–10 min',
    iconName: 'call-outline',
    backgroundColor: theme.colors.phoneCall,
    accentColor: theme.colors.phoneCallAccent,
    badgeText: 'Next step',
  },
  {
    key: 'progress',
    route: 'ProgressTracking',
    title: 'Progress Tracking',
    description: 'Review your recent practice history and steady speaking habits.',
    duration: 'Overview',
    iconName: 'bar-chart-outline',
    backgroundColor: theme.colors.progress,
    accentColor: theme.colors.progressAccent,
    buttonLabel: 'View Progress',
  },
];

/**
 * DashboardScreen (Prompt 9)
 * Displays welcome message, date, profile icon, logout with confirmation,
 * daily summary, practice stats, and cards for all 5 main modules.
 */
export default function DashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { stats } = usePractice();

  const firstName = user?.fullName?.split(' ')[0] || 'Friend';

  const confirmLogout = () => {
    Alert.alert(
      'Log out of FluentSteps?',
      'Your practice history will stay safely saved on this device for when you return.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.headerRow}>
          <View style={styles.userBlock}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={24} color={theme.colors.primaryDark} />
            </View>
            <View style={styles.greetingText}>
              <Text style={styles.dateText}>{formatTodayDate()}</Text>
              <Text style={styles.welcomeTitle} numberOfLines={1}>
                Welcome, {firstName}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={confirmLogout}
            accessibilityRole="button"
            accessibilityLabel="Log out"
          >
            <Ionicons name="log-out-outline" size={20} color={theme.colors.danger} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Daily Summary Banner */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="sunny-outline" size={22} color={theme.colors.primaryDark} />
            <Text style={styles.summaryTitle}>Daily Practice Summary</Text>
          </View>
          <Text style={styles.summaryBody}>
            {stats.todayCount > 0
              ? `You completed ${stats.todayCount} session${
                  stats.todayCount === 1 ? '' : 's'
                } today (${stats.todayMinutes} min). Wonderful steady effort!`
              : 'Whenever you feel ready today, even 3 calm minutes of practice counts.'}
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.totalMinutes}m</Text>
              <Text style={styles.statLabel}>Total Time</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.completedCount}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.streak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>
          </View>
        </View>

        {/* Section Header + Browse All Modules link */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Your Practice Space</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('PracticeHome')}
            accessibilityRole="button"
            accessibilityLabel="Browse all practice modules"
          >
            <Text style={styles.seeAllLink}>All Modules</Text>
          </TouchableOpacity>
        </View>

        {/* 5 Navigation Cards */}
        {DASHBOARD_CARDS.map((item) => (
          <PracticeCard
            key={item.key}
            title={item.title}
            description={item.description}
            duration={item.duration}
            iconName={item.iconName}
            backgroundColor={item.backgroundColor}
            accentColor={item.accentColor}
            badgeText={item.badgeText}
            buttonLabel={item.buttonLabel || 'Start Practice'}
            onPress={() => navigation.navigate(item.route)}
          />
        ))}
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
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  userBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.card,
    ...theme.shadows.soft,
  },
  greetingText: {
    flex: 1,
  },
  dateText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    fontWeight: theme.fontWeights.medium,
    marginBottom: 2,
  },
  welcomeTitle: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.dangerLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.round,
    gap: 5,
  },
  logoutText: {
    fontSize: theme.fontSizes.xs + 1,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.danger,
  },
  summaryCard: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
    marginBottom: theme.spacing.xxl,
    ...theme.shadows.soft,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  summaryTitle: {
    fontSize: theme.fontSizes.md + 1,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primaryDark,
  },
  summaryBody: {
    fontSize: theme.fontSizes.sm + 1,
    color: theme.colors.textSecondary,
    lineHeight: theme.lineHeights.tight + 2,
    marginBottom: theme.spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    alignItems: 'center',
    ...theme.shadows.soft,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: theme.colors.divider,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
  },
  seeAllLink: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.primary,
  },
});
