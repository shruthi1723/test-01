import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme/theme';

/**
 * Reusable PracticeCard component (Prompt 11).
 * Uses soft pastel accent colors per practice category, rounded corners,
 * subtle cross-platform shadows, and an accessible Start Practice button.
 */
export default function PracticeCard({
  title,
  description,
  iconName = 'book-outline',
  duration = '5 min',
  backgroundColor = theme.colors.pacedReading,
  accentColor = theme.colors.pacedReadingAccent,
  buttonLabel = 'Start Practice',
  badgeText,
  onPress,
  style,
  testID,
}) {
  return (
    <TouchableOpacity
      testID={testID}
      activeOpacity={0.88}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${description}. Estimated time ${duration}.`}
      style={[styles.card, { borderLeftColor: accentColor }, style]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor }]}>
          <Ionicons name={iconName} size={26} color={accentColor} />
        </View>

        <View style={styles.metaColumn}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={2}>
              {title}
            </Text>
          </View>

          <View style={styles.badgesRow}>
            <View style={[styles.durationPill, { backgroundColor }]}>
              <Ionicons name="time-outline" size={13} color={accentColor} />
              <Text style={[styles.durationText, { color: accentColor }]}>
                {duration}
              </Text>
            </View>

            {badgeText ? (
              <View style={styles.statusPill}>
                <Text style={styles.statusPillText}>{badgeText}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <Text style={styles.description}>{description}</Text>

      <View style={styles.footerRow}>
        <View style={[styles.ctaButton, { backgroundColor }]}>
          <Text style={[styles.ctaText, { color: accentColor }]}>
            {buttonLabel}
          </Text>
          <Ionicons name="arrow-forward" size={16} color={accentColor} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderLeftWidth: 5,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm + 2,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  metaColumn: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: theme.spacing.xs + 2,
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.borderRadius.round,
    gap: 4,
  },
  durationText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.semibold,
  },
  statusPill: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.backgroundAlt,
  },
  statusPillText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    fontWeight: theme.fontWeights.medium,
  },
  description: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: theme.lineHeights.tight + 1,
    marginBottom: theme.spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md + 2,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.round,
    gap: theme.spacing.xs + 2,
  },
  ctaText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
  },
});
