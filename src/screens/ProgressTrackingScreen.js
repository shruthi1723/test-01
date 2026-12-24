import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePractice } from '../context/PracticeContext';
import { PRACTICE_TYPE_LABELS } from '../utils/sampleSessions';
import theme from '../theme/theme';

function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  } catch (_err) {
    return '';
  }
}

/**
 * ProgressTrackingScreen
 * Shows the signed-in user's personal practice sessions and summary totals.
 * Ready to be expanded with full charts/filters from Prompts 18–24.
 */
export default function ProgressTrackingScreen() {
  const { sessions, stats } = usePractice();

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <View style={styles.statsCard}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{stats.totalMinutes}m</Text>
                <Text style={styles.statLabel}>Total Time</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{stats.completedCount}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{stats.streak}</Text>
                <Text style={styles.statLabel}>Day Streak</Text>
              </View>
            </View>
            <Text style={styles.sectionTitle}>Recent Sessions</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.sessionCard}>
            <View style={styles.sessionHeader}>
              <Text style={styles.sessionTitle} numberOfLines={1}>
                {item.exerciseTitle}
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  item.completed ? styles.statusDone : styles.statusPending,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    item.completed ? styles.statusTextDone : styles.statusTextPending,
                  ]}
                >
                  {item.completed ? 'Completed' : 'In Progress'}
                </Text>
              </View>
            </View>

            <View style={styles.metaRow}>
              <Text style={styles.metaText}>
                {PRACTICE_TYPE_LABELS[item.practiceType] || item.practiceType}
              </Text>
              <Text style={styles.metaDot}>•</Text>
              <Text style={styles.metaText}>{Math.round(item.duration / 60)} min</Text>
              <Text style={styles.metaDot}>•</Text>
              <Text style={styles.metaText}>{formatShortDate(item.createdAt)}</Text>
            </View>

            {item.notes ? <Text style={styles.notesText}>{item.notes}</Text> : null}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="leaf-outline" size={28} color={theme.colors.mutedText} />
            <Text style={styles.emptyText}>
              Your completed practice sessions will appear here.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  headerBlock: {
    marginBottom: theme.spacing.md,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.progress,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
    borderWidth: 1,
    borderColor: '#CFE4E8',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.progressAccent,
  },
  statLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
  },
  sessionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.sm + 2,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.soft,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  sessionTitle: {
    flex: 1,
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: theme.borderRadius.round,
  },
  statusDone: {
    backgroundColor: theme.colors.successLight,
  },
  statusPending: {
    backgroundColor: theme.colors.warningLight,
  },
  statusText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.semibold,
  },
  statusTextDone: {
    color: theme.colors.success,
  },
  statusTextPending: {
    color: theme.colors.warning,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: theme.spacing.xs,
  },
  metaText: {
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.mutedText,
  },
  metaDot: {
    color: theme.colors.border,
  },
  notesText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 4,
    lineHeight: 20,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxxl,
    gap: theme.spacing.sm,
  },
  emptyText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.mutedText,
  },
});
