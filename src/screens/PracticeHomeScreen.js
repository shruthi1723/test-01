import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PracticeCard from '../components/PracticeCard';
import { PRACTICE_MODULES } from '../utils/practiceContent';
import theme from '../theme/theme';

/**
 * PracticeHomeScreen (Prompt 12)
 * Lists all available practice modules using FlatList and reusable PracticeCard.
 */
export default function PracticeHomeScreen({ navigation }) {
  const renderModule = ({ item }) => (
    <PracticeCard
      title={item.title}
      description={item.shortDescription}
      duration={item.duration}
      iconName={item.iconName}
      backgroundColor={item.backgroundColor}
      accentColor={item.accentColor}
      badgeText={item.badgeText}
      onPress={() => navigation.navigate(item.route)}
      testID={`practice-card-${item.id}`}
    />
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <FlatList
        data={PRACTICE_MODULES}
        keyExtractor={(item) => item.id}
        renderItem={renderModule}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Choose a Practice Module</Text>
            <Text style={styles.subtitle}>
              Every exercise is designed to be calm, private, and unhurried. Pick the
              module that feels right for you today.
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
  header: {
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSizes.sm + 1,
    color: theme.colors.textSecondary,
    lineHeight: theme.lineHeights.tight + 2,
  },
});
