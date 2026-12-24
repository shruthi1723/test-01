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
import { READING_PASSAGES } from '../utils/practiceContent';
import { PRACTICE_TYPES } from '../utils/sampleSessions';
import theme from '../theme/theme';

const PACE_OPTIONS = [
  { id: 'very_slow', label: 'Very Gentle', secondsPerSentence: 9 },
  { id: 'comfortable', label: 'Calm', secondsPerSentence: 6 },
  { id: 'steady', label: 'Steady', secondsPerSentence: 4 },
];

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * PacedReadingScreen (Prompts 13, 14, 17)
 * Sentence-by-sentence reading passages across difficulty levels with
 * adjustable pace, timer, start/pause/restart, recording, and completion summary.
 */
export default function PacedReadingScreen({ navigation }) {
  const { addSession } = usePractice();

  const [selectedPassageId, setSelectedPassageId] = useState(READING_PASSAGES[0].id);
  const [selectedPace, setSelectedPace] = useState(PACE_OPTIONS[1]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const sessionTimerRef = useRef(null);
  const paceTimerRef = useRef(null);

  const passage =
    READING_PASSAGES.find((p) => p.id === selectedPassageId) || READING_PASSAGES[0];
  const sentences = passage.sentences;

  const clearTimers = () => {
    if (sessionTimerRef.current) {
      clearInterval(sessionTimerRef.current);
      sessionTimerRef.current = null;
    }
    if (paceTimerRef.current) {
      clearInterval(paceTimerRef.current);
      paceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    if (!isRunning || isComplete) {
      clearTimers();
      return undefined;
    }

    sessionTimerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    paceTimerRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev < sentences.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, selectedPace.secondsPerSentence * 1000);

    return () => clearTimers();
  }, [isRunning, isComplete, selectedPace.secondsPerSentence, sentences.length]);

  const handleSelectPassage = (id) => {
    clearTimers();
    setSelectedPassageId(id);
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setIsRunning(false);
    setIsComplete(false);
    setSavedNotice(false);
  };

  const handleStart = () => {
    setIsComplete(false);
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleRestart = () => {
    clearTimers();
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setIsRunning(false);
    setIsComplete(false);
    setSavedNotice(false);
  };

  const handleComplete = async () => {
    clearTimers();
    setIsRunning(false);
    setIsComplete(true);

    if (!savedNotice) {
      await addSession({
        practiceType: PRACTICE_TYPES.PACED_READING,
        exerciseTitle: passage.title,
        duration: Math.max(elapsedSeconds, 15),
        completed: true,
        notes: `Read ${sentences.length} sentences at ${selectedPace.label} pace.`,
      });
      setSavedNotice(true);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Instructions Card */}
        <View style={styles.tipCard}>
          <Ionicons name="book-outline" size={20} color={theme.colors.pacedReadingAccent} />
          <Text style={styles.tipText}>
            Take an easy breath before each sentence. You can pause, move backward, or
            stay on any sentence for as long as you like—there is no time pressure.
          </Text>
        </View>

        {/* Passage Level Selector */}
        <Text style={styles.sectionLabel}>Choose a Passage Level</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {READING_PASSAGES.map((item) => {
            const active = item.id === passage.id;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => handleSelectPassage(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {item.level}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Pace Selector */}
        <Text style={styles.sectionLabel}>Auto-Advance Reading Pace (Optional)</Text>
        <View style={styles.paceRow}>
          {PACE_OPTIONS.map((option) => {
            const active = option.id === selectedPace.id;
            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.paceChip, active && styles.paceChipActive]}
                onPress={() => setSelectedPace(option)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.paceChipText, active && styles.paceChipTextActive]}>
                  {option.label}
                </Text>
                <Text style={[styles.paceSubText, active && styles.paceSubTextActive]}>
                  {option.secondsPerSentence}s/line
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Active Passage Card */}
        <View style={styles.readingCard}>
          <View style={styles.readingHeader}>
            <View style={styles.flex}>
              <Text style={styles.passageTitle}>{passage.title}</Text>
              <Text style={styles.sentenceCounter}>
                Sentence {currentIndex + 1} of {sentences.length}
              </Text>
            </View>
            <View style={styles.timerBadge}>
              <Ionicons name="time-outline" size={15} color={theme.colors.pacedReadingAccent} />
              <Text style={styles.timerValue}>{formatClock(elapsedSeconds)}</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${((currentIndex + 1) / sentences.length) * 100}%` },
              ]}
            />
          </View>

          <View style={styles.sentencesList}>
            {sentences.map((line, index) => {
              const isCurrent = index === currentIndex;
              const isDone = index < currentIndex;
              return (
                <TouchableOpacity
                  key={`${passage.id}-${index}`}
                  onPress={() => setCurrentIndex(index)}
                  style={[
                    styles.sentenceItem,
                    isCurrent && styles.sentenceCurrent,
                    isDone && styles.sentenceDone,
                  ]}
                >
                  <Text
                    style={[
                      styles.sentenceText,
                      isCurrent && styles.sentenceTextCurrent,
                      isDone && styles.sentenceTextDone,
                    ]}
                  >
                    {line}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Manual Sentence Navigation */}
          <View style={styles.navRow}>
            <TouchableOpacity
              style={[styles.navBtn, currentIndex === 0 && styles.navBtnDisabled]}
              disabled={currentIndex === 0}
              onPress={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            >
              <Ionicons name="chevron-back" size={18} color={theme.colors.primaryDark} />
              <Text style={styles.navBtnText}>Previous</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.navBtn,
                currentIndex === sentences.length - 1 && styles.navBtnDisabled,
              ]}
              disabled={currentIndex === sentences.length - 1}
              onPress={() =>
                setCurrentIndex((prev) => Math.min(sentences.length - 1, prev + 1))
              }
            >
              <Text style={styles.navBtnText}>Next</Text>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.primaryDark} />
            </TouchableOpacity>
          </View>

          {/* Controls */}
          <View style={styles.controlsRow}>
            {isRunning ? (
              <AppButton
                title="Pause"
                variant="secondary"
                iconName="pause"
                onPress={handlePause}
                fullWidth={false}
                style={styles.controlFlex}
              />
            ) : (
              <AppButton
                title={elapsedSeconds > 0 ? 'Resume' : 'Start'}
                iconName="play"
                onPress={handleStart}
                fullWidth={false}
                style={styles.controlFlex}
              />
            )}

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
            title={isComplete ? 'Completed!' : 'Finish & Save Summary'}
            variant="success"
            iconName="checkmark-circle-outline"
            onPress={handleComplete}
            disabled={isComplete}
            style={styles.finishButton}
          />
        </View>

        {/* Completion Summary */}
        {isComplete ? (
          <View style={styles.summaryCard}>
            <Ionicons name="checkmark-circle" size={32} color={theme.colors.success} />
            <Text style={styles.summaryTitle}>You completed this practice session!</Text>
            <Text style={styles.summaryText}>
              Great effort reading “{passage.title}” for {formatClock(elapsedSeconds)} at a{' '}
              {selectedPace.label.toLowerCase()} pace. Keep practising at your comfortable
              speed.
            </Text>
            <AppButton
              title="Back to Practice Modules"
              variant="outline"
              size="sm"
              onPress={() => navigation.navigate('PracticeHome')}
              style={styles.summaryBtn}
            />
          </View>
        ) : null}

        {/* Audio Recorder (Prompt 14) */}
        <AudioRecorderPanel
          title="Record Your Reading (Optional)"
          accentColor={theme.colors.pacedReadingAccent}
          accentBackground={theme.colors.pacedReading}
        />

        {/* Speech-to-Text Companion (Prompt 17) */}
        <SpeechFeedbackPanel
          accentColor={theme.colors.pacedReadingAccent}
          accentBackground={theme.colors.pacedReading}
        />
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
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.pacedReading,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  tipText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  sectionLabel: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  chip: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chipActive: {
    backgroundColor: theme.colors.pacedReadingAccent,
    borderColor: theme.colors.pacedReadingAccent,
  },
  chipText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.textSecondary,
  },
  chipTextActive: {
    color: theme.colors.textInverse,
    fontWeight: theme.fontWeights.semibold,
  },
  paceRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  paceChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing.sm + 2,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  paceChipActive: {
    backgroundColor: theme.colors.pacedReading,
    borderColor: theme.colors.pacedReadingAccent,
  },
  paceChipText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
  },
  paceChipTextActive: {
    color: theme.colors.primaryDark,
  },
  paceSubText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  paceSubTextActive: {
    color: theme.colors.pacedReadingAccent,
  },
  readingCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.card,
  },
  readingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  passageTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
  },
  sentenceCounter: {
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.pacedReading,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.borderRadius.round,
    gap: 5,
  },
  timerValue: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primaryDark,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 6,
    backgroundColor: theme.colors.backgroundAlt,
    borderRadius: theme.borderRadius.round,
    overflow: 'hidden',
    marginBottom: theme.spacing.lg,
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.pacedReadingAccent,
    borderRadius: theme.borderRadius.round,
  },
  sentencesList: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  sentenceItem: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.cardSoft,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  sentenceCurrent: {
    backgroundColor: theme.colors.pacedReading,
    borderColor: theme.colors.pacedReadingAccent,
  },
  sentenceDone: {
    opacity: 0.65,
  },
  sentenceText: {
    fontSize: theme.fontSizes.md,
    lineHeight: theme.lineHeights.normal + 2,
    color: theme.colors.textSecondary,
  },
  sentenceTextCurrent: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
    lineHeight: theme.lineHeights.relaxed,
  },
  sentenceTextDone: {
    color: theme.colors.mutedText,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm + 2,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.backgroundAlt,
    gap: 4,
  },
  navBtnDisabled: {
    opacity: 0.4,
  },
  navBtnText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.primaryDark,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm + 2,
  },
  controlFlex: {
    flex: 1,
  },
  finishButton: {
    marginTop: theme.spacing.xs,
  },
  summaryCard: {
    backgroundColor: theme.colors.successLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C5E6D7',
    marginBottom: theme.spacing.lg,
  },
  summaryTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.success,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  summaryText: {
    fontSize: theme.fontSizes.sm + 1,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: theme.spacing.md,
  },
  summaryBtn: {
    marginTop: theme.spacing.xs,
  },
});
