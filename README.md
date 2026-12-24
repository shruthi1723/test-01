# FluentSteps – Speech Practice Companion

**Tagline:** *Speak at Your Own Pace. Grow Your Confidence.*

FluentSteps is a calm, accessibility-focused speech practice companion built with **React Native + Expo (JavaScript)**, **React Navigation**, **AsyncStorage**, **React Context + useReducer**, and **Jest**.

> **Status:** Prompts **1–17** are implemented. Because the original prompt text cut off mid-sentence inside Prompt 17 (*"If speech recognition is unavailable, allow the..."*), Prompts 18–24 are scaffolded with clean routes (`PhoneCallPractice` and `ProgressTracking`) ready to be expanded once provided.

---

## Implemented Modules (Prompts 1–17)

1. **Theme** (`src/theme/theme.js`) – Calm pastel palette, spacing, radii, typography, and shadows.
2. **Welcome Screen** (`src/screens/WelcomeScreen.js`) – App name, tagline, accessible native illustration, intro, Login/Register buttons.
3. **Login Screen UI** (`src/screens/LoginScreen.js`) – Reusable inputs, show/hide password toggle, `KeyboardAvoidingView`, validation, and Register link.
4. **Registration Screen UI & Components** (`src/screens/RegisterScreen.js`, `src/components/AppTextInput.js`, `src/components/AppButton.js`).
5. **Navigation Setup** (`src/navigation/AuthStack.js`, `src/navigation/AppStack.js`) – Native stack navigators.
6. **Authentication Validation** (`src/utils/validation.js`) – Email, password (6+ chars), required fields, name, and confirmation matching.
7. **Local Authentication** (`src/context/AuthContext.js`) – Register, login, logout, current user management via AsyncStorage.
8. **Stay Logged In** (`src/navigation/RootNavigator.js`) – Checks AsyncStorage on launch with a loading indicator before routing.
9. **Dashboard & Logout** (`src/screens/DashboardScreen.js`) – Greeting, date, profile icon, logout confirmation alert, daily summary, stats, and 5 module cards.
10. **Practice Session Model & Sample Data** (`src/utils/sampleSessions.js`, `src/context/PracticeContext.js`) – Per-user isolated practice history.
11. **Practice Card Component** (`src/components/PracticeCard.js`) – Soft category accents, duration pills, subtle shadows.
12. **Practice Home Screen** (`src/screens/PracticeHomeScreen.js`) – `FlatList` of all practice modules.
13. **Paced Reading Screen** (`src/screens/PacedReadingScreen.js`) – Difficulty levels, sentence-by-sentence reading, adjustable pace, timer, start/pause/restart, completion summary.
14. **Microphone & Audio Recording** (`src/components/AudioRecorderPanel.js`) – Powered by `expo-audio` + `expo-file-system` with local-only private storage, permission error handling, pause/resume, playback, and delete confirmation.
15. **Easy-Onset Practice** (`src/screens/EasyOnsetScreen.js`) – Simple guide, words/phrases/sentences, timer, recording, encouraging messages.
16. **Slow-Speech Practice** (`src/screens/SlowSpeechScreen.js`) – Words/short/long sentences, adjustable visual pacing animation, timer, recording, completion summary.
17. **Speech Recognition & Feedback** (`src/services/speechRecognition.js`, `src/components/SpeechFeedbackPanel.js`) – Optional speech-to-text via `expo-speech-recognition` (dev build) or Web Speech API, with graceful fallback so users can continue practising freely when unavailable.

---

## Setup & Installation

Install dependencies using Expo's CLI so package versions align with your installed Expo SDK:

```bash
npm install
npx expo install @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context @react-native-async-storage/async-storage expo-audio expo-file-system @expo/vector-icons
npx expo install --fix
```

Run the app:

```bash
npx expo start
```

Run Jest unit tests:

```bash
npm test
```

> **Note for Node.js 26+:** If you encounter peer-dependency or engine notices with SDK 54, upgrade to the latest stable Expo SDK with `npx expo install expo@latest` followed by `npx expo install --fix`.

---

## Important Disclosures & Limitations

### Local Authentication (Development Only)
Authentication in `src/context/AuthContext.js` uses **AsyncStorage on the device** with a lightweight demo digest for convenience. It is **not** production-grade server authentication: there is no backend server, no cryptographic password hashing (bcrypt/Argon2), no password reset email, and no multi-device sync. Each registered user receives a unique `userId` so practice records remain separated per local account.

### Microphone Recordings & Privacy
Recordings created with `AudioRecorderPanel` stay **locally on the user's device** and are never uploaded without explicit permission.

### Speech Recognition Notice
- Ordinary speech-to-text **cannot** reliably detect stuttering, count stuttering events, or diagnose any speech disorder.
- Recognition errors are clearly framed as technical/environmental limits, not speech errors.
- `expo-speech-recognition` requires a custom **Expo development build** (`npx expo run:android` / `npx expo run:ios`); in **Expo Go**, `SpeechFeedbackPanel` degrades gracefully so users can continue practising with timers and voice recording.
