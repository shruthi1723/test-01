import {
  PRACTICE_TYPES,
  computePracticeStats,
  createPracticeSession,
  createSampleSessionsForUser,
} from '../src/utils/sampleSessions';

describe('sampleSessions model & stats', () => {
  test('createSampleSessionsForUser creates all 4 practice types scoped to userId', () => {
    const sessions = createSampleSessionsForUser('user_42');
    expect(sessions).toHaveLength(4);
    expect(sessions.every((s) => s.userId === 'user_42')).toBe(true);

    const types = sessions.map((s) => s.practiceType);
    expect(types).toContain(PRACTICE_TYPES.PACED_READING);
    expect(types).toContain(PRACTICE_TYPES.EASY_ONSET);
    expect(types).toContain(PRACTICE_TYPES.SLOW_SPEECH);
    expect(types).toContain(PRACTICE_TYPES.PHONE_CALL);

    sessions.forEach((session) => {
      expect(session).toHaveProperty('id');
      expect(session).toHaveProperty('userId');
      expect(session).toHaveProperty('practiceType');
      expect(session).toHaveProperty('exerciseTitle');
      expect(session).toHaveProperty('duration');
      expect(session).toHaveProperty('completed');
      expect(session).toHaveProperty('createdAt');
      expect(session).toHaveProperty('notes');
    });
  });

  test('createPracticeSession normalizes duration and notes', () => {
    const session = createPracticeSession({
      userId: 'u1',
      practiceType: PRACTICE_TYPES.EASY_ONSET,
      exerciseTitle: 'Warm Vowels',
      duration: -10,
      completed: true,
      notes: '  Felt relaxed  ',
    });

    expect(session.duration).toBe(0);
    expect(session.notes).toBe('Felt relaxed');
    expect(session.userId).toBe('u1');
  });

  test('computePracticeStats calculates total time, completed count, and streak', () => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const stats = computePracticeStats([
      createPracticeSession({
        userId: 'u1',
        practiceType: PRACTICE_TYPES.PACED_READING,
        exerciseTitle: 'Today',
        duration: 180,
        completed: true,
        createdAt: today.toISOString(),
      }),
      createPracticeSession({
        userId: 'u1',
        practiceType: PRACTICE_TYPES.SLOW_SPEECH,
        exerciseTitle: 'Yesterday',
        duration: 120,
        completed: true,
        createdAt: yesterday.toISOString(),
      }),
      createPracticeSession({
        userId: 'u1',
        practiceType: PRACTICE_TYPES.PHONE_CALL,
        exerciseTitle: 'Draft',
        duration: 60,
        completed: false,
        createdAt: today.toISOString(),
      }),
    ]);

    expect(stats.totalSessions).toBe(3);
    expect(stats.completedCount).toBe(2);
    expect(stats.totalSeconds).toBe(360);
    expect(stats.totalMinutes).toBe(6);
    expect(stats.todayCount).toBe(2);
    expect(stats.streak).toBe(2);
  });
});
