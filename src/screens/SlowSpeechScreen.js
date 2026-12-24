import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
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
import { SLOW_SPEECH_EXERCISES } from '../utils/practiceContent';
import { PRACTICE_TYPES } from '../utils/sampleSessions';
import theme from '../theme/theme';

const SPEED_LEVELS = [
  { id: 'gentle', label: 'Extra Slow', pulseMs: 2600 },
  { id: 'calm', label: 'Calm', pulseMs: 1800 },
  { id: 'steady', label: 'Steady', pulseMs: 1200 },
];

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * SlowSpeechScreen (Prompts 16, 14, 17)
 * Guided slow-speech exercises with visual pacing pulse, adjustable speed,
 * start/pause/restart controls, recording, timer, and completion summary.
 */
export default function SlowSpeechScreen({ navigation }) {
  const { addSession } = usePractice();

  const [selectedSetId, setSelectedSetId] = useState(SLOW_SPEECH_EXERCISES[0].id);
  const [speedLevel, setSpeedLevel] = useState(SPEED_LEVELS[1]);
  const [itemIndex, setItemIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [completed, setCompleted] = useState(false);

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  const exerciseSet =
    SLOW_SPEECH_EXERCISES.find((ex) => ex.id === selectedSetId) ||
    SLOW_SPEECH_EXERCISES[0];
  const currentText = exerciseSet.items[itemIndex] || exerciseSet.items[0];

  useEffect(() => {
    if (!isRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      pulseAnim.stopAnimation();
      return undefined;
    }

    timerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: speedLevel.pulseMs,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: speedLevel.pulseMs,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      loop.stop();
    };
  }, [isRunning, pulseAnim, speedLevel.pulseMs]);

  const handleRestart = () => {
    setIsRunning(false);
    setElapsedSeconds(0);
    setItemIndex(0);
    setCompleted(false);
    pulseAnim.setValue(0);
  };

  const handleSelectSet = (id) => {
    setSelectedSetId(id);
    setItemIndex(0);
    setCompleted(false);
  };

  const handleFinish = async () => {
    setIsRunning(false);
    setCompleted(true);
    await addSession({
      practiceType: PRACTICE_TYPES.SLOW_SPEECH,
      exerciseTitle: exerciseSet.title,
      duration: Math.max(elapsedSeconds, 20),
      completed: true,
      notes: `Slow-speech practice at ${speedLevel.label} pace.`,
    });
  };

  const barWidth = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['18%', '100%'],
  });

  const circleScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.18],
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introCard}>
          <Ionicons
            name="speedometer-outline"
            size={20}
            color={theme.colors.slowSpeechAccent}
          />
          <Text style={styles.introText}>
            Follow the gentle expanding circle and pacing bar as you say each word or
            sentence slowly and clearly. Pause whenever you want.
          </Text>
        </View>

        {/* Category Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {SLOW_SPEECH_EXERCISES.map((set) => {
            const active = set.id === exerciseSet.id;
            return (
              <TouchableOpacity
                key={set.id}
                style={[styles.tabChip, active && styles.tabChipActive]}
                onPress={() => handleSelectSet(set.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {set.category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Adjustable Pace */}
        <Text style={styles.sectionLabel}>Visual Pacing Speed</Text>
        <View style={styles.speedRow}>
          {SPEED_LEVELS.map((level) => {
            const active = level.id === speedLevel.id;
            return (
              <TouchableOpacity
                key={level.id}
                style={[styles.speedChip, active && styles.speedChipActive]}
                onPress={() => setSpeedLevel(level)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.speedText, active && styles.speedTextActive]}>
                  {level.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Visual Pacing Card */}
        <View style={styles.mainCard}>
          <View style={styles.cardHeader}>
            <View style={styles.flex}>
              <Text style={styles.cardTitle}>{exerciseSet.title}</Text>
              <Text style={styles.counterText}>
                Item {itemIndex + 1} of {exerciseSet.items.length}
              </Text>
            </View>
            <View style={styles.timerBadge}>
              <Ionicons name="time-outline" size={14} color={theme.colors.slowSpeechAccent} />
              <Text style={styles.timerText}>{formatClock(elapsedSeconds)}</Text>
            </View>
          </View>

          <Text style={styles.tipText}>{exerciseSet.tip}</Text>

          {/* Animated Visual Pacing Guide */}
          <View style={styles.visualizerBox}>
            <Animated.View
              style={[
                styles.pacingCircle,
                { transform: [{ scale: circleScale }] },
              ]}
            >
              <Text style={styles.circleLabel}>
                {isRunning ? 'Slowly' : 'Ready'}
              </Text>
            </Animated.View>

            <View style={styles.waveTrack}>
              <Animated.View style={[styles.waveFill, { width: barWidth }]} />
            </View>
            <Text style={styles.promptText}>{currentText}</Text>
          </View>

          {/* Navigation between items */}
          <View style={styles.navRow}>
            <TouchableOpacity
              style={[styles.navBtn, itemIndex === 0 && styles.navBtnDisabled]}
              disabled={itemIndex === 0}
              onPress={() => setItemIndex((prev) => Math.max(0, prev - 1))}
            >
              <Ionicons name="chevron-back" size={18} color={theme.colors.slowSpeechAccent} />
              <Text style={styles.navText}>Previous</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.navBtn,
                itemIndex === exerciseSet.items.length - 1 && styles.navBtnDisabled,
              ]}
              disabled={itemIndex === exerciseSet.items.length - 1}
              onPress={() =>
                setItemIndex((prev) => Math.min(exerciseSet.items.length - 1, prev + 1))
              }
            >
              <Text style={styles.navText}>Next</Text>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.slowSpeechAccent} />
            </TouchableOpacity>
          </View>

          {/* Start / Pause / Restart */}
          <View style={styles.controlsRow}>
            <AppButton
              title={isRunning ? 'Pause' : elapsedSeconds > 0 ? 'Resume' : 'Start'}
              iconName={isRunning ? 'pause' : 'play'}
              onPress={() => setIsRunning((prev) => !prev)}
              fullWidth={false}
              style={[styles.controlFlex, !isRunning && styles.purpleBtn]}
              variant={isRunning ? 'secondary' : 'primary'}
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
            title={completed ? 'Summary Saved' : 'Complete & Save Summary'}
            variant="success"
            iconName="checkmark-circle-outline"
            onPress={handleFinish}
            disabled={completed}
          />
        </View>

        {completed ? (
          <View style={styles.summaryCard}>
            <Ionicons name="checkmark-circle" size={32} color={theme.colors.success} />
            <Text style={styles.summaryTitle}>Great effort!</Text>
            <Text style={styles.summaryText}>
              You completed “{exerciseSet.title}” in {formatClock(elapsedSeconds)} at a{' '}
              {speedLevel.label.toLowerCase()} pace. Keep practising at your comfortable
              speed.
            </Text>
            <AppButton
              title="Explore More Modules"
              variant="outline"
              size="sm"
              onPress={() => navigation.navigate('PracticeHome')}
            />
          </View>
        ) : null}

        <AudioRecorderPanel
          title="Record Your Slow Speech (Optional)"
          accentColor={theme.colors.slowSpeechAccent}
          accentBackground={theme.colors.slowSpeech}
        />

        <SpeechFeedbackPanel
          accentColor={theme.colors.slowSpeechAccent}
          accentBackground={theme.colors.slowSpeech}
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
  introCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.slowSpeech,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  introText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  tabChip: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  tabChipActive: {
    backgroundColor: theme.colors.slowSpeechAccent,
    borderColor: theme.colors.slowSpeechAccent,
  },
  tabText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeights.medium,
  },
  tabTextActive: {
    color: theme.colors.textInverse,
    fontWeight: theme.fontWeights.semibold,
  },
  sectionLabel: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  speedRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  speedChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing.sm + 2,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  speedChipActive: {
    backgroundColor: theme.colors.slowSpeech,
    borderColor: theme.colors.slowSpeechAccent,
  },
  speedText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.textSecondary,
  },
  speedTextActive: {
    color: theme.colors.slowSpeechAccent,
    fontWeight: theme.fontWeights.bold,
  },
  mainCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  cardTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
  },
  counterText: {
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.slowSpeech,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.borderRadius.round,
    gap: 5,
  },
  timerText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.slowSpeechAccent,
    fontVariant: ['tabular-nums'],
  },
  tipText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  visualizerBox: {
    backgroundColor: theme.colors.slowSpeech,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  pacingCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: theme.colors.slowSpeechAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
    ...theme.shadows.soft,
  },
  circleLabel: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textInverse,
  },
  waveTrack: {
    width: '100%',
    height: 8,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.round,
    overflow: 'hidden',
    marginBottom: theme.spacing.lg,
  },
  waveFill: {
    height: '100%',
    backgroundColor: theme.colors.slowSpeechAccent,
    borderRadius: theme.borderRadius.round,
  },
  promptText: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
    textAlign: 'center',
    lineHeight: 30,
  },
  navRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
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
  navText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.slowSpeechAccent,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm + 2,
  },
  controlFlex: {
    flex: 1,
  },
  purpleBtn: {
    backgroundColor: theme.colors.slowSpeechAccent,
  },
  summaryCard: {
    backgroundColor: theme.colors.successLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: '#C5E6D7',
  },
  summaryTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.success,
    marginTop: theme.spacing.sm,
  },
  summaryText: {
    fontSize: theme.fontSizes.sm + 1,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginVertical: theme.spacing.sm,
  },
});
