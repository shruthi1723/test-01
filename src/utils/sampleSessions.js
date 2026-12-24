/**
 * Practice Session Model & Sample Data (Prompt 10)
 *
 * Consistent, extensible schema for every FluentSteps practice session:
 * - id: string
 * - userId: string
 * - practiceType: 'paced_reading' | 'easy_onset' | 'slow_speech' | 'phone_call'
 * - exerciseTitle: string
 * - duration: number (seconds)
 * - completed: boolean
 * - createdAt: string (ISO 8601 timestamp)
 * - notes: string
 */

export const PRACTICE_TYPES = {
  PACED_READING: 'paced_reading',
  EASY_ONSET: 'easy_onset',
  SLOW_SPEECH: 'slow_speech',
  PHONE_CALL: 'phone_call',
};

export const PRACTICE_TYPE_LABELS = {
  [PRACTICE_TYPES.PACED_READING]: 'Paced Reading',
  [PRACTICE_TYPES.EASY_ONSET]: 'Easy-Onset',
  [PRACTICE_TYPES.SLOW_SPEECH]: 'Slow Speech',
  [PRACTICE_TYPES.PHONE_CALL]: 'Phone-Call Practice',
};

function isoDaysAgo(daysAgo, hoursAgo = 0) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(Math.max(8, date.getHours() - hoursAgo), 15, 0, 0);
  return date.toISOString();
}

export function createPracticeSession({
  id,
  userId,
  practiceType,
  exerciseTitle,
  duration = 0,
  completed = true,
  createdAt,
  notes = '',
}) {
  return {
    id: id || `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId,
    practiceType,
    exerciseTitle,
    duration: Math.max(0, Math.round(duration)),
    completed: Boolean(completed),
    createdAt: createdAt || new Date().toISOString(),
    notes: notes.trim(),
  };
}

/**
 * Default sample sessions scoped to a specific userId so users only ever
 * view and manage their own practice records.
 */
export function createSampleSessionsForUser(userId) {
  return [
    createPracticeSession({
      id: `sample_paced_${userId}`,
      userId,
      practiceType: PRACTICE_TYPES.PACED_READING,
      exerciseTitle: 'Morning Walk Passage',
      duration: 240,
      completed: true,
      createdAt: isoDaysAgo(0, 2),
      notes: 'Paused gently at each period and felt calm.',
    }),
    createPracticeSession({
      id: `sample_easy_${userId}`,
      userId,
      practiceType: PRACTICE_TYPES.EASY_ONSET,
      exerciseTitle: 'Soft Vowel Starts',
      duration: 180,
      completed: true,
      createdAt: isoDaysAgo(1, 1),
      notes: 'Practised gentle breath release on open words.',
    }),
    createPracticeSession({
      id: `sample_slow_${userId}`,
      userId,
      practiceType: PRACTICE_TYPES.SLOW_SPEECH,
      exerciseTitle: 'Everyday Short Sentences',
      duration: 210,
      completed: true,
      createdAt: isoDaysAgo(2, 0),
      notes: 'Followed the visual pacing wave smoothly.',
    }),
    createPracticeSession({
      id: `sample_phone_${userId}`,
      userId,
      practiceType: PRACTICE_TYPES.PHONE_CALL,
      exerciseTitle: 'Appointment Greeting Check-In',
      duration: 150,
      completed: false,
      createdAt: isoDaysAgo(3, 3),
      notes: 'Drafted opening lines for a future call practice.',
    }),
  ];
}

export const sampleSessions = createSampleSessionsForUser('demo_user');

export function computePracticeStats(sessions = []) {
  const completedSessions = sessions.filter((s) => s.completed);
  const totalSeconds = sessions.reduce((sum, s) => sum + (Number(s.duration) || 0), 0);

  const todayKey = new Date().toISOString().slice(0, 10);
  const todaySessions = sessions.filter(
    (s) => typeof s.createdAt === 'string' && s.createdAt.slice(0, 10) === todayKey
  );
  const todaySeconds = todaySessions.reduce(
    (sum, s) => sum + (Number(s.duration) || 0),
    0
  );

  // Calculate consecutive day streak ending today or yesterday
  const uniqueDays = new Set(
    completedSessions
      .map((s) => (typeof s.createdAt === 'string' ? s.createdAt.slice(0, 10) : null))
      .filter(Boolean)
  );

  let streak = 0;
  const cursor = new Date();
  const cursorKey = () => cursor.toISOString().slice(0, 10);

  if (!uniqueDays.has(cursorKey())) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (uniqueDays.has(cursorKey())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    totalSessions: sessions.length,
    completedCount: completedSessions.length,
    totalSeconds,
    totalMinutes: Math.round(totalSeconds / 60),
    todayCount: todaySessions.length,
    todaySeconds,
    todayMinutes: Math.round(todaySeconds / 60),
    streak,
  };
}
