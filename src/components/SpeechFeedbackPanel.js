import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme/theme';
import {
  calculatePracticePace,
  getSpeechModule,
  getSupportiveFeedback,
  getWebSpeechConstructor,
  isSpeechRecognitionAvailable,
  mapRecognitionError,
} from '../services/speechRecognition';

/**
 * Speech Recognition & Supportive Feedback Panel (Prompt 17).
 *
 * Clearly distinguishes technical speech recognition limitations from speech
 * difficulties, never claims to detect stuttering or diagnose a condition,
 * and allows users to continue practising smoothly when unavailable.
 */
export default function SpeechFeedbackPanel({
  accentColor = theme.colors.secondary,
  accentBackground = theme.colors.secondarySoft,
  onTranscriptUpdate,
}) {
  const available = isSpeechRecognitionAvailable();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [techError, setTechError] = useState('');
  const [completedOnce, setCompletedOnce] = useState(false);

  const webRecognitionRef = useRef(null);
  const timerRef = useRef(null);
  const nativeSubscriptionsRef = useRef([]);

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const cleanupNativeListeners = () => {
    nativeSubscriptionsRef.current.forEach((sub) => {
      try {
        if (sub && typeof sub.remove === 'function') {
          sub.remove();
        }
      } catch (_err) {
        // Ignore cleanup failure
      }
    });
    nativeSubscriptionsRef.current = [];
  };

  useEffect(() => {
    return () => {
      stopTimer();
      cleanupNativeListeners();
      if (webRecognitionRef.current) {
        try {
          webRecognitionRef.current.stop();
        } catch (_err) {
          // Ignore stop errors
        }
      }
    };
  }, []);

  const startTimer = () => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setDurationSeconds((prev) => prev + 1);
    }, 1000);
  };

  const startListening = async () => {
    if (!available) return;

    setTechError('');
    setCompletedOnce(false);
    setTranscript('');
    setDurationSeconds(0);

    const WebSpeech = getWebSpeechConstructor();
    if (WebSpeech) {
      try {
        const recognition = new WebSpeech();
        recognition.lang = 'en-US';
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onstart = () => {
          setIsListening(true);
          startTimer();
        };

        recognition.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i += 1) {
            combined += `${event.results[i][0]?.transcript || ''} `;
          }
          const cleaned = combined.trim();
          setTranscript(cleaned);
          if (onTranscriptUpdate) onTranscriptUpdate(cleaned);
        };

        recognition.onerror = (event) => {
          setTechError(mapRecognitionError(event?.error));
          setIsListening(false);
          stopTimer();
        };

        recognition.onend = () => {
          setIsListening(false);
          stopTimer();
          setCompletedOnce(true);
        };

        webRecognitionRef.current = recognition;
        recognition.start();
      } catch (_err) {
        setTechError(mapRecognitionError('unknown'));
        setIsListening(false);
        stopTimer();
      }
      return;
    }

    const nativeMod = getSpeechModule();
    if (!nativeMod) {
      setTechError('Speech recognition is unavailable in this environment.');
      return;
    }

    try {
      const perm = await nativeMod.requestPermissionsAsync();
      if (!perm?.granted) {
        setTechError(mapRecognitionError('not-allowed'));
        return;
      }

      cleanupNativeListeners();
      if (typeof nativeMod.addListener === 'function') {
        nativeSubscriptionsRef.current.push(
          nativeMod.addListener('start', () => {
            setIsListening(true);
            startTimer();
          }),
          nativeMod.addListener('result', (event) => {
            const nextText = event?.results?.[0]?.transcript || '';
            setTranscript(nextText);
            if (onTranscriptUpdate) onTranscriptUpdate(nextText);
          }),
          nativeMod.addListener('error', (event) => {
            setTechError(mapRecognitionError(event?.error));
            setIsListening(false);
            stopTimer();
          }),
          nativeMod.addListener('end', () => {
            setIsListening(false);
            stopTimer();
            setCompletedOnce(true);
          })
        );
      }

      nativeMod.start({
        lang: 'en-US',
        interimResults: true,
        continuous: true,
      });
    } catch (_err) {
      setTechError(mapRecognitionError('unknown'));
      setIsListening(false);
      stopTimer();
    }
  };

  const stopListening = () => {
    stopTimer();
    setIsListening(false);
    setCompletedOnce(true);

    if (webRecognitionRef.current) {
      try {
        webRecognitionRef.current.stop();
      } catch (_err) {
        // Ignore stop errors
      }
    }

    const nativeMod = getSpeechModule();
    if (nativeMod && typeof nativeMod.stop === 'function') {
      try {
        nativeMod.stop();
      } catch (_err) {
        // Ignore stop errors
      }
    }
  };

  const pace = calculatePracticePace(transcript, durationSeconds);
  const supportiveMessage = getSupportiveFeedback({
    wordCount: pace.wordCount,
    durationSeconds,
    completed: completedOnce && !isListening && !techError,
  });

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={[styles.iconPill, { backgroundColor: accentBackground }]}>
          <Ionicons name="sparkles-outline" size={18} color={accentColor} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Speech-to-Text Companion (Optional)</Text>
          <Text style={styles.subtitle}>
            {available
              ? isListening
                ? 'Listening calmly...'
                : 'See recognized text & gentle pacing cues'
              : 'Unavailable in this environment'}
          </Text>
        </View>
      </View>

      {!available ? (
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle-outline" size={18} color={theme.colors.primary} />
          <Text style={styles.infoText}>
            Live speech recognition requires a supported web browser or an Expo development
            build with `expo-speech-recognition`. You can continue practising freely using
            the timer and voice recorder above!
          </Text>
        </View>
      ) : (
        <>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              {
                backgroundColor: isListening ? theme.colors.danger : accentColor,
              },
            ]}
            onPress={isListening ? stopListening : startListening}
            accessibilityRole="button"
            accessibilityLabel={isListening ? 'Stop listening' : 'Start speech recognition'}
          >
            <Ionicons
              name={isListening ? 'stop-circle-outline' : 'mic-outline'}
              size={20}
              color={theme.colors.textInverse}
            />
            <Text style={styles.actionBtnText}>
              {isListening ? 'Stop Listening' : 'Start Listening'}
            </Text>
          </TouchableOpacity>

          {techError ? (
            <View style={styles.errorBanner} accessibilityLiveRegion="polite">
              <Ionicons name="construct-outline" size={16} color={theme.colors.warning} />
              <Text style={styles.errorText}>{techError}</Text>
            </View>
          ) : null}

          <View style={styles.transcriptBox}>
            <Text style={styles.transcriptLabel}>Recognized text</Text>
            <Text style={transcript ? styles.transcriptText : styles.transcriptPlaceholder}>
              {transcript || 'Your spoken words will appear here when listening is active.'}
            </Text>
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metricPill}>
              <Text style={styles.metricLabel}>Duration</Text>
              <Text style={styles.metricValue}>{durationSeconds}s</Text>
            </View>
            <View style={styles.metricPill}>
              <Text style={styles.metricLabel}>Words</Text>
              <Text style={styles.metricValue}>{pace.wordCount}</Text>
            </View>
            <View style={[styles.metricPill, styles.metricWide]}>
              <Text style={styles.metricLabel}>Pace guide</Text>
              <Text style={styles.metricValue}>{pace.label}</Text>
            </View>
          </View>

          <View style={styles.supportBanner}>
            <Ionicons name="heart-outline" size={16} color={theme.colors.success} />
            <Text style={styles.supportText}>{supportiveMessage}</Text>
          </View>
        </>
      )}

      <Text style={styles.disclaimer}>
        Note: Speech recognition is only a helpful visual mirror. It does not measure
        fluency, detect stuttering, or provide medical feedback. Recognition mistakes are
        technical limits—not speech errors.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.soft,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  iconPill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm + 2,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.textSecondary,
    lineHeight: 19,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  actionBtnText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.textInverse,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.warningLight,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm + 2,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.text,
    lineHeight: 18,
  },
  transcriptBox: {
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  transcriptLabel: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.mutedText,
    marginBottom: 4,
  },
  transcriptText: {
    fontSize: theme.fontSizes.sm + 1,
    color: theme.colors.text,
    lineHeight: 22,
  },
  transcriptPlaceholder: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.placeholder,
    fontStyle: 'italic',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  metricPill: {
    flex: 1,
    backgroundColor: theme.colors.backgroundAlt,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
    alignItems: 'center',
  },
  metricWide: {
    flex: 1.5,
  },
  metricLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
  },
  metricValue: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
    marginTop: 2,
  },
  supportBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.successLight,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm + 2,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  supportText: {
    flex: 1,
    fontSize: theme.fontSizes.xs + 1,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.success,
  },
  disclaimer: {
    fontSize: theme.fontSizes.xs - 1,
    color: theme.colors.mutedText,
    lineHeight: 16,
    marginTop: theme.spacing.xs,
  },
});
