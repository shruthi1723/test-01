import React, { useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AudioRecorderPanel from '../components/AudioRecorderPanel';
import SpeechFeedbackPanel from '../components/SpeechFeedbackPanel';
import { usePractice } from '../context/PracticeContext';
import { EASY_ONSET_EXERCISES, EASY_ONSET_GUIDE } from '../utils/practiceContent';
import { PRACTICE_TYPES } from '../utils/sampleSessions';
import theme from '../theme/theme';

const ENCOURAGEMENTS = [
  'Great effort! Take your time before the next word.',
  'Soft and steady—nice calm practice!',
  'Every gentle start is a helpful step forward.',
  'Well done! Keep practising at your comfortable pace.',
];

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * EasyOnsetScreen (Prompts 15, 14, 17)
 * Simple, supportive easy-onset exercises with zero grading or medical claims.
 */
export default function EasyOnsetScreen() {
  const { addSession } = usePractice();

  const [selectedSetId, setSelectedSetId] = useState(EASY_ONSET_EXERCISES[0].id);
  const [itemIndex, setItemIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [encouragement, setEncouragement] = useState('');
  const [completed, setCompleted] = useState(false);

  const timerRef = useRef(null);

  const exerciseSet =
    EASY_ONSET_EXERCISES.find((ex) => ex.id === selectedSetId) || EASY_ONSET_EXERCISES[0];
  const currentPrompt = exerciseSet.items[itemIndex] || exerciseSet.items[0];

  useEffect(() => {
    if (!timerRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      return undefined;
    }

    timerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const selectSet = (id) => {
    setSelectedSetId(id);
    setItemIndex(0);
    setEncouragement('');
    setCompleted(false);
  };

  const handleNextItem = () => {
    setEncouragement(ENCOURAGEMENTS[itemIndex % ENCOURAGEMENTS.length]);
    if (itemIndex < exerciseSet.items.length - 1) {
      setItemIndex((prev) => prev + 1);
    } else {
      handleFinishSession();
    }
  };

  const handleFinishSession = async () => {
    setTimerRunning(false);
    setCompleted(true);
    setEncouragement('You completed this easy-onset exercise. Great effort!');
    await addSession({
      practiceType: PRACTICE_TYPES.EASY_ONSET,
      exerciseTitle: exerciseSet.title,
      duration: Math.max(elapsedSeconds, 20),
      completed: true,
      notes: `Practised ${exerciseSet.items.length} ${exerciseSet.category.toLowerCase()} with gentle breath release.`,
    });
  };

  const handleRestart = () => {
    setTimerRunning(false);
    setElapsedSeconds(0);
    setItemIndex(0);
    setCompleted(false);
    setEncouragement('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Simple Explanation */}
        <View style={styles.guideCard}>
          <View style={styles.guideHeader}>
            <Ionicons name="leaf-outline" size={22} color={theme.colors.easyOnsetAccent} />
            <Text style={styles.guideTitle}>What is Easy-Onset?</Text>
          </View>
          <Text style={styles.guideIntro}>
            Easy-onset simply means starting a word softly and gently, letting a little
            breath flow first instead of pushing hard on the opening sound.
          </Text>
          {EASY_ONSET_GUIDE.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={styles.stepDot}>
                <Text style={styles.stepNum}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Category Selector */}
        <View style={styles.tabsRow}>
          {EASY_ONSET_EXERCISES.map((set) => {
            const active = set.id === exerciseSet.id;
            return (
              <TouchableOpacity
                key={set.id}
                style={[styles.tabChip, active && styles.tabChipActive]}
                onPress={() => selectSet(set.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {set.category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Practice Prompt Card */}
        <View style={styles.practiceCard}>
          <View style={styles.practiceHeader}>
            <View style={styles.flex}>
              <Text style={styles.exerciseTitle}>{exerciseSet.title}</Text>
              <Text style={styles.exerciseCounter}>
                Prompt {itemIndex + 1} of {exerciseSet.items.length}
              </Text>
            </View>
            <View style={styles.timerBadge}>
              <Ionicons name="time-outline" size={14} color={theme.colors.easyOnsetAccent} />
              <Text style={styles.timerText}>{formatClock(elapsedSeconds)}</Text>
            </View>
          </View>

          <Text style={styles.tipLine}>{exerciseSet.tip}</Text>

          <View style={styles.promptBox}>
            <Text style={styles.breathHint}>Breathe softly in → exhale → say gently:</Text>
            <Text style={styles.promptText}>{currentPrompt}</Text>
          </View>

          {encouragement ? (
            <View style={styles.encourageBanner} accessibilityLiveRegion="polite">
              <Ionicons name="heart" size={16} color={theme.colors.easyOnsetAccent} />
              <Text style={styles.encourageText}>{encouragement}</Text>
            </View>
          ) : null}

          <View style={styles.controlsRow}>
            <AppButton
              title={timerRunning ? 'Pause Timer' : 'Start Timer'}
              variant="secondary"
              iconName={timerRunning ? 'pause' : 'play'}
              onPress={() => setTimerRunning((prev) => !prev)}
              fullWidth={false}
              style={styles.controlFlex}
            />
            <AppButton
              title="Restart"
              variant="outline"
              iconName="refresh"
              onPress={handleRestart}
              fullWidth={false}
              style={styles.controlFlex}
            />
          </View>

          <AppButton
            title={
              completed
                ? 'Exercise Completed'
                : itemIndex === exerciseSet.items.length - 1
                ? 'Complete Exercise'
                : 'Next Practice Prompt'
            }
            variant="success"
            iconName="arrow-forward-circle-outline"
            iconPosition="right"
            onPress={handleNextItem}
            disabled={completed}
          />
        </View>

        <AudioRecorderPanel
          title="Practice Recording & Playback"
          accentColor={theme.colors.easyOnsetAccent}
          accentBackground={theme.colors.easyOnset}
        />

        <SpeechFeedbackPanel
          accentColor={theme.colors.easyOnsetAccent}
          accentBackground={theme.colors.easyOnset}
        />

        <Text style={styles.footnote}>
          FluentSteps supports comfortable self-practice and does not grade fluency or
          make medical claims.
        </Text>
      </ScrollView>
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
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  guideCard: {
    backgroundColor: theme.colors.easyOnset,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: '#CCE8DA',
  },
  guideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs + 2,
  },
  guideTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.easyOnsetAccent,
  },
  guideIntro: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNum: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.easyOnsetAccent,
  },
  stepText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.text,
    lineHeight: 20,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  tabChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing.sm + 2,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  tabChipActive: {
    backgroundColor: theme.colors.easyOnsetAccent,
    borderColor: theme.colors.easyOnsetAccent,
  },
  tabText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.textSecondary,
  },
  tabTextActive: {
    color: theme.colors.textInverse,
    fontWeight: theme.fontWeights.semibold,
  },
  practiceCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.card,
  },
  practiceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  exerciseTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
  },
  exerciseCounter: {
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.easyOnset,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.borderRadius.round,
    gap: 5,
  },
  timerText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.easyOnsetAccent,
    fontVariant: ['tabular-nums'],
  },
  tipLine: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  promptBox: {
    backgroundColor: theme.colors.easyOnset,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.xxl,
    paddingHorizontal: theme.spacing.lg,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  breathHint: {
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.easyOnsetAccent,
    fontWeight: theme.fontWeights.medium,
    marginBottom: theme.spacing.sm,
  },
  promptText: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
    textAlign: 'center',
    lineHeight: 34,
  },
  encourageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.successLight,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm + 2,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  encourageText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.easyOnsetAccent,
    fontWeight: theme.fontWeights.medium,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm + 2,
  },
  controlFlex: {
    flex: 1,
  },
  footnote: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    textAlign: 'center',
    lineHeight: 17,
  },
});
