import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import theme from '../theme/theme';

function formatSeconds(ms = 0) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Microphone Recording & Playback Panel (Prompt 14).
 * Uses `expo-audio` (official modern replacement for deprecated `expo-av`).
 * Recordings stay completely local and private on the user's device.
 */
export default function AudioRecorderPanel({
  title = 'Voice Practice Recorder',
  accentColor = theme.colors.primary,
  accentBackground = theme.colors.primarySoft,
  onRecordingSaved,
}) {
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder, 300);

  const [permissionStatus, setPermissionStatus] = useState('unknown');
  const [isPaused, setIsPaused] = useState(false);
  const [recordingUri, setRecordingUri] = useState(null);
  const [lastDurationMs, setLastDurationMs] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  const player = useAudioPlayer(recordingUri ? { uri: recordingUri } : null);
  const playerStatus = useAudioPlayerStatus(player);

  useEffect(() => {
    return () => {
      try {
        if (player && player.playing) {
          player.pause();
        }
      } catch (_err) {
        // Ignore cleanup errors on unmount
      }
    };
  }, [player]);

  const ensurePermission = async () => {
    try {
      setErrorMessage('');
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      setPermissionStatus(permission.granted ? 'granted' : 'denied');

      if (!permission.granted) {
        setErrorMessage(
          'Microphone permission is required to record. Please enable it in your device settings to use recording.'
        );
        return false;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      return true;
    } catch (_err) {
      setErrorMessage(
        'Could not request microphone access on this device. You can still complete this exercise without recording.'
      );
      return false;
    }
  };

  const handleStartRecording = async () => {
    const allowed = await ensurePermission();
    if (!allowed) return;

    try {
      if (player && player.playing) {
        player.pause();
      }
      setErrorMessage('');
      setIsPaused(false);
      setRecordingUri(null);
      setLastDurationMs(0);

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
    } catch (_err) {
      setErrorMessage(
        'Unable to start recording right now. Please try again or continue practising without recording.'
      );
    }
  };

  const handlePauseRecording = () => {
    try {
      if (typeof audioRecorder.pause === 'function') {
        audioRecorder.pause();
        setIsPaused(true);
      } else {
        setErrorMessage('Pause is not supported on this device.');
      }
    } catch (_err) {
      setErrorMessage('Could not pause recording on this device.');
    }
  };

  const handleResumeRecording = () => {
    try {
      audioRecorder.record();
      setIsPaused(false);
    } catch (_err) {
      setErrorMessage('Could not resume recording. Please start a new recording.');
    }
  };

  const handleStopRecording = async () => {
    try {
      const duration = recorderState.durationMillis || 0;
      await audioRecorder.stop();
      const savedUri = audioRecorder.uri || null;

      setIsPaused(false);
      setLastDurationMs(duration);
      setRecordingUri(savedUri);

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      if (savedUri && onRecordingSaved) {
        onRecordingSaved({ uri: savedUri, durationMs: duration });
      }
    } catch (_err) {
      setErrorMessage('Could not save the recording. Please try again.');
    }
  };

  const handlePlayPause = async () => {
    if (!recordingUri) return;
    try {
      if (playerStatus.playing) {
        player.pause();
      } else {
        if (
          playerStatus.duration > 0 &&
          playerStatus.currentTime >= playerStatus.duration - 0.1
        ) {
          player.seekTo(0);
        }
        player.play();
      }
    } catch (_err) {
      setErrorMessage('Could not play back this recording on your device.');
    }
  };

  const performDelete = async () => {
    try {
      if (player && player.playing) {
        player.pause();
      }
      if (recordingUri && Platform.OS !== 'web') {
        const info = await FileSystem.getInfoAsync(recordingUri);
        if (info.exists) {
          await FileSystem.deleteAsync(recordingUri, { idempotent: true });
        }
      }
    } catch (_err) {
      // Even if file cleanup fails, clear the local reference
    } finally {
      setRecordingUri(null);
      setLastDurationMs(0);
      setErrorMessage('');
    }
  };

  const handleDeleteRecording = () => {
    Alert.alert(
      'Delete recording?',
      'This removes your private recording from this device permanently.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: performDelete },
      ]
    );
  };

  const isRecording = Boolean(recorderState.isRecording);
  const statusLabel = isRecording
    ? isPaused
      ? 'Recording paused'
      : 'Recording in progress...'
    : recordingUri
    ? 'Recording saved privately on device'
    : 'Ready to record (optional)';

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={[styles.iconPill, { backgroundColor: accentBackground }]}>
          <Ionicons
            name={isRecording && !isPaused ? 'mic' : 'mic-outline'}
            size={18}
            color={isRecording && !isPaused ? theme.colors.danger : accentColor}
          />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
        <Text style={styles.timerText}>
          {isRecording
            ? formatSeconds(recorderState.durationMillis)
            : formatSeconds(lastDurationMs)}
        </Text>
      </View>

      {errorMessage ? (
        <View style={styles.errorBanner} accessibilityLiveRegion="polite">
          <Ionicons name="warning-outline" size={16} color={theme.colors.danger} />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.controlsRow}>
        {!isRecording ? (
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: accentColor }]}
            onPress={handleStartRecording}
            accessibilityRole="button"
            accessibilityLabel="Start recording"
          >
            <Ionicons name="radio-button-on" size={18} color={theme.colors.textInverse} />
            <Text style={styles.controlBtnTextPrimary}>
              {recordingUri ? 'Record Again' : 'Record'}
            </Text>
          </TouchableOpacity>
        ) : (
          <>
            {isPaused ? (
              <TouchableOpacity
                style={[styles.controlBtn, { backgroundColor: accentColor }]}
                onPress={handleResumeRecording}
                accessibilityRole="button"
                accessibilityLabel="Resume recording"
              >
                <Ionicons name="play" size={18} color={theme.colors.textInverse} />
                <Text style={styles.controlBtnTextPrimary}>Resume</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.controlBtn, styles.warningBtn]}
                onPress={handlePauseRecording}
                accessibilityRole="button"
                accessibilityLabel="Pause recording"
              >
                <Ionicons name="pause" size={18} color={theme.colors.warning} />
                <Text style={[styles.controlBtnText, { color: theme.colors.warning }]}>
                  Pause
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.controlBtn, styles.stopBtn]}
              onPress={handleStopRecording}
              accessibilityRole="button"
              accessibilityLabel="Stop recording"
            >
              <Ionicons name="stop" size={18} color={theme.colors.textInverse} />
              <Text style={styles.controlBtnTextPrimary}>Stop</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {recordingUri && !isRecording ? (
        <View style={styles.playbackBar}>
          <TouchableOpacity
            style={[styles.playbackBtn, { backgroundColor: accentBackground }]}
            onPress={handlePlayPause}
            accessibilityRole="button"
            accessibilityLabel={playerStatus.playing ? 'Pause playback' : 'Play recording'}
          >
            <Ionicons
              name={playerStatus.playing ? 'pause-circle' : 'play-circle'}
              size={22}
              color={accentColor}
            />
            <Text style={[styles.playbackText, { color: accentColor }]}>
              {playerStatus.playing ? 'Pause Playback' : 'Play Recording'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDeleteRecording}
            accessibilityRole="button"
            accessibilityLabel="Delete recording"
          >
            <Ionicons name="trash-outline" size={18} color={theme.colors.danger} />
            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.privacyRow}>
        <Ionicons name="lock-closed-outline" size={13} color={theme.colors.mutedText} />
        <Text style={styles.privacyText}>
          Private by default: recordings stay on your device and are never uploaded.
          {permissionStatus === 'denied' ? ' (Mic permission needed)' : ''}
        </Text>
      </View>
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
  statusText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    marginTop: 2,
  },
  timerText: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
    fontVariant: ['tabular-nums'],
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.dangerLight,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm + 2,
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  errorText: {
    flex: 1,
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.danger,
    lineHeight: 18,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  controlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.xs + 2,
  },
  warningBtn: {
    backgroundColor: theme.colors.warningLight,
  },
  stopBtn: {
    backgroundColor: theme.colors.danger,
  },
  controlBtnTextPrimary: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.textInverse,
  },
  controlBtnText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
  },
  playbackBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
    gap: theme.spacing.sm,
  },
  playbackBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.xs + 2,
  },
  playbackText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.dangerLight,
    gap: 4,
  },
  deleteText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.danger,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: theme.spacing.md,
    gap: 6,
  },
  privacyText: {
    flex: 1,
    fontSize: theme.fontSizes.xs,
    color: theme.colors.mutedText,
    lineHeight: 16,
  },
});
