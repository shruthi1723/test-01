import theme from '../theme/theme';
import { PRACTICE_TYPES } from './sampleSessions';

/**
 * Curated practice modules and calm, accessible exercise content
 * for Prompts 12, 13, 15, and 16.
 */

export const PRACTICE_MODULES = [
  {
    id: PRACTICE_TYPES.PACED_READING,
    route: 'PacedReading',
    title: 'Paced Reading',
    shortDescription:
      'Read short passages one sentence at a time with an adjustable gentle pace and no time pressure.',
    duration: '5–8 min',
    iconName: 'book-outline',
    backgroundColor: theme.colors.pacedReading,
    accentColor: theme.colors.pacedReadingAccent,
    badgeText: 'Guided',
  },
  {
    id: PRACTICE_TYPES.EASY_ONSET,
    route: 'EasyOnset',
    title: 'Easy-Onset Practice',
    shortDescription:
      'Explore gentle, relaxed ways to begin words and phrases with soft breathing and calm starts.',
    duration: '4–6 min',
    iconName: 'leaf-outline',
    backgroundColor: theme.colors.easyOnset,
    accentColor: theme.colors.easyOnsetAccent,
    badgeText: 'Beginner friendly',
  },
  {
    id: PRACTICE_TYPES.SLOW_SPEECH,
    route: 'SlowSpeech',
    title: 'Slow-Speech Practice',
    shortDescription:
      'Practise words and sentences at a comfortable, unhurried speed using a visual pacing wave.',
    duration: '5–7 min',
    iconName: 'speedometer-outline',
    backgroundColor: theme.colors.slowSpeech,
    accentColor: theme.colors.slowSpeechAccent,
    badgeText: 'Visual pace',
  },
  {
    id: PRACTICE_TYPES.PHONE_CALL,
    route: 'PhoneCallPractice',
    title: 'Phone-Call Practice',
    shortDescription:
      'Build comfort with everyday phone greetings, questions, and short call scripts at your pace.',
    duration: '5–10 min',
    iconName: 'call-outline',
    backgroundColor: theme.colors.phoneCall,
    accentColor: theme.colors.phoneCallAccent,
    badgeText: 'Coming next',
  },
];

export const READING_PASSAGES = [
  {
    id: 'easy_morning',
    level: 'Easy',
    title: 'A Calm Morning Walk',
    estimatedMinutes: 3,
    sentences: [
      'The morning air feels cool and gentle outside.',
      'Sunlight warms the leaves along the quiet path.',
      'I take a slow breath and enjoy the peaceful start.',
      'Each step feels steady, relaxed, and unhurried.',
      'Today is a good day to move at my own pace.',
    ],
  },
  {
    id: 'medium_tea',
    level: 'Medium',
    title: 'Making a Warm Cup of Tea',
    estimatedMinutes: 5,
    sentences: [
      'Making a cup of tea is a simple daily moment to slow down.',
      'First, fresh water warms softly in the kettle on the stove.',
      'While waiting, I relax my shoulders and unclench my jaw.',
      'Steam rises in gentle curls as the tea leaves steep inside the mug.',
      'Holding the warm cup reminds me to breathe calmly before speaking.',
      'There is never a need to rush through the small moments of the day.',
    ],
  },
  {
    id: 'steady_library',
    level: 'Comfortable Challenge',
    title: 'Visiting the Neighborhood Library',
    estimatedMinutes: 7,
    sentences: [
      'On Saturday afternoons, I enjoy visiting the quiet neighborhood library.',
      'Tall wooden shelves line the room with stories, travel guides, and journals.',
      'At the front desk, I pause, smile, and greet the librarian warmly.',
      'Speaking slowly makes it easier to ask where a new book might be located.',
      'After choosing two interesting books, I find a sunny chair near the window.',
      'Reading a few pages aloud at home helps my voice feel steady and comfortable.',
      'Every small practice session builds a little more ease for the next conversation.',
    ],
  },
];

export const EASY_ONSET_GUIDE = [
  'Rest your shoulders and take a gentle, natural breath in through your nose.',
  'Let a tiny bit of air begin to flow outward before starting the first sound.',
  'Ease gently into the opening vowel or word—like sliding onto ice rather than jumping.',
  'Keep your jaw and lips soft. There is no score and no rush.',
];

export const EASY_ONSET_EXERCISES = [
  {
    id: 'eo_words',
    category: 'Words',
    title: 'Gentle Open Vowels',
    tip: 'Begin each word with a soft exhale before the vowel sound.',
    items: ['easy', 'open', 'always', 'afternoon', 'orange', 'evening'],
  },
  {
    id: 'eo_phrases',
    category: 'Short Phrases',
    title: 'Warm Greetings',
    tip: 'Link the words gently and pause comfortably between phrases.',
    items: [
      'I am ready',
      'All is calm',
      'Open the door',
      'Enjoy your day',
      'At my own pace',
    ],
  },
  {
    id: 'eo_sentences',
    category: 'Sentences',
    title: 'Everyday Easy-Onset Sentences',
    tip: 'Take an easy breath at the start of each sentence and relax into the first word.',
    items: [
      'I enjoy a quiet walk each evening.',
      'Always take your time when sharing a thought.',
      'Our afternoon plans are calm and simple.',
      'Every slow breath helps me feel settled.',
    ],
  },
];

export const SLOW_SPEECH_EXERCISES = [
  {
    id: 'ss_words',
    category: 'Words',
    title: 'Calm Single Words',
    tip: 'Stretch vowels just slightly so each word feels smooth and clear.',
    items: ['morning', 'welcome', 'together', 'listener', 'comfortable', 'breathe'],
  },
  {
    id: 'ss_short',
    category: 'Short Sentences',
    title: 'Relaxed Everyday Phrases',
    tip: 'Follow the glowing circle and move to the next word only when you feel ready.',
    items: [
      'I can take my time.',
      'Let us begin slowly.',
      'Thank you for listening.',
      'That sounds really nice.',
      'I feel calm right now.',
    ],
  },
  {
    id: 'ss_long',
    category: 'Longer Sentences',
    title: 'Unhurried Full Thoughts',
    tip: 'Add natural pauses at commas and breathe softly between ideas.',
    items: [
      'When I speak at a slower pace, I give myself space to think and breathe.',
      'Good conversations are not a race, and listeners appreciate calm clarity.',
      'If a word feels tight, I can pause, relax my shoulders, and continue softly.',
      'Practising for a few quiet minutes each day supports my comfort over time.',
    ],
  },
];
