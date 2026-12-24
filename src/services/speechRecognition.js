import { Platform } from 'react-native';

/**
 * Speech recognition service wrapper (Prompt 17).
 *
 * Uses `expo-speech-recognition` when installed in a native development build,
 * or the browser Web Speech API on web. Inside Expo Go (where custom native
 * modules are unavailable), it degrades gracefully so users can keep practising
 * with timers and local audio recording.
 *
 * IMPORTANT: Ordinary speech-to-text cannot reliably detect stuttering,
 * count stuttering events, or diagnose any speech disorder. Recognition errors
 * must always be treated as technical/environmental limits, not speech errors.
 */

let nativeSpeechModule = null;
try {
  // Optional native dependency: safely skipped if unavailable (e.g. Expo Go)
  // eslint-disable-next-line global-require
  const pkg = require('expo-speech-recognition');
  nativeSpeechModule = pkg.ExpoSpeechRecognitionModule || null;
} catch (_err) {
  nativeSpeechModule = null;
}

export function getWebSpeechConstructor() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return null;
  }
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionAvailable() {
  if (Platform.OS === 'web') {
    return Boolean(getWebSpeechConstructor());
  }
  return Boolean(
    nativeSpeechModule &&
      typeof nativeSpeechModule.start === 'function' &&
      (typeof nativeSpeechModule.isRecognitionAvailable !== 'function' ||
        nativeSpeechModule.isRecognitionAvailable())
  );
}

export function getSpeechModule() {
  return nativeSpeechModule;
}

export function mapRecognitionError(errorCode) {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone or speech recognition permission was declined. This is a device setting, not a reflection of your speech.';
    case 'no-speech':
      return 'The microphone did not pick up clear sound. Try speaking closer to the mic in a quieter space—take your time.';
    case 'network':
      return 'The speech recognition service had a network hiccup. You can continue practising offline without speech-to-text.';
    case 'audio-capture':
      return 'The microphone could not be reached right now. Please check if another app is using it.';
    case 'aborted':
      return 'Listening was stopped early. Restart whenever you feel ready.';
    default:
      return 'Speech recognition had a technical issue. That is completely okay—recognition tools often miss words, and you can continue practising at your own pace.';
  }
}

export function getSupportiveFeedback({ wordCount = 0, durationSeconds = 0, completed = false }) {
  if (completed) {
    return 'You completed this practice session. Great effort!';
  }
  if (wordCount === 0) {
    return 'Take your time. Speak whenever you feel ready.';
  }
  const wpm = durationSeconds > 0 ? Math.round((wordCount / durationSeconds) * 60) : 0;
  if (wpm > 0 && wpm <= 125) {
    return 'Nice, calm pace! Keep practising at your comfortable pace.';
  }
  if (wpm > 125 && wpm <= 160) {
    return 'Great effort! Feel free to pause between phrases whenever it feels comfortable.';
  }
  return 'Great effort! Remember you can slow down slightly if that helps you feel more relaxed.';
}

export function calculatePracticePace(transcript = '', durationSeconds = 0) {
  const words = transcript
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = words.length;
  const wpm = durationSeconds >= 2 ? Math.round((wordCount / durationSeconds) * 60) : 0;

  let label = 'Waiting to hear';
  if (wordCount > 0 && durationSeconds < 2) {
    label = 'Listening...';
  } else if (wpm > 0 && wpm <= 110) {
    label = 'Very calm pace';
  } else if (wpm > 110 && wpm <= 145) {
    label = 'Comfortable pace';
  } else if (wpm > 145) {
    label = 'Brisk pace';
  }

  return { wordCount, wpm, label };
}
