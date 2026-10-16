/**
 * "Find your match" quiz. Question tree, tags and weights are the brand's
 * spec, unchanged. Emoji and `vibe` lines are presentation only (newly
 * written — confirm tone with the brand before launch).
 *
 * Flow: start at `experience`; its options route via `next`. The second
 * question's chosen option carries `tags`, which are scored against
 * `weights` to rank products.
 */

export const QUIZ_START = 'experience';

/** Quiz product keys → storefront product handles. */
export const QUIZ_PRODUCTS = {
  bubblegum_ultra_thin: 'bubblebae',
  chocolate_multi_textured: 'dark-desire',
  ultra_thin_extra_time: 'ultrathin-extratime',
};

export const QUIZ_QUESTIONS = {
  experience: {
    question: 'What kind of experience are you looking for?',
    vibe: 'No wrong answers. Only vibes.',
    options: [
      { key: 'ultra_thin', label: 'Ultra-thin / natural feel', emoji: '🪶', next: 'natural_priority' },
      { key: 'texture', label: 'More sensation / texture', emoji: '⚡', next: 'extra_texture' },
      { key: 'longer_lasting', label: 'Longer-lasting', emoji: '⏳', next: 'want_ultra_thin' },
      { key: 'flavoured', label: 'Flavoured / fun', emoji: '🍬', next: 'flavour_choice' },
      { key: 'unsure', label: "I'm not sure", emoji: '🤷', next: 'try_something' },
    ],
  },

  natural_priority: {
    question: 'What matters more?',
    vibe: 'Be honest. We won’t tell.',
    options: [
      { key: 'maximum_natural', label: 'Maximum natural feel', emoji: '🌿', tags: ['natural', 'ultra_thin'] },
      {
        key: 'natural_longer',
        label: 'Natural feel + longer-lasting',
        emoji: '🌿⏳',
        tags: ['natural', 'longer_lasting', 'ultra_thin'],
      },
    ],
  },

  extra_texture: {
    question: 'Do you like a little extra texture?',
    vibe: 'Dots, ribs, the works?',
    options: [
      { key: 'yes', label: 'Yes', emoji: '🔥', tags: ['texture', 'chocolate'] },
      { key: 'no', label: 'No', emoji: '🫧', tags: ['natural', 'ultra_thin', 'bubblegum'] },
    ],
  },

  want_ultra_thin: {
    question: 'Do you want ultra-thin too?',
    vibe: 'Why not both?',
    options: [
      { key: 'yes', label: 'Yes', emoji: '🙌', tags: ['ultra_thin', 'longer_lasting'] },
      { key: 'no', label: 'No / Not sure', emoji: '🤔', tags: ['longer_lasting'] },
    ],
  },

  flavour_choice: {
    question: 'Which sounds better?',
    vibe: 'Pick your flavour era.',
    options: [
      { key: 'bubblegum', label: 'Bubblegum flavour', emoji: '🫧', tags: ['bubblegum', 'flavoured'] },
      { key: 'chocolate', label: 'Chocolate flavour', emoji: '🍫', tags: ['chocolate', 'flavoured', 'texture'] },
    ],
  },

  try_something: {
    question: 'What would you like to try?',
    vibe: 'Main character energy, any way you like it.',
    options: [
      { key: 'natural_thin', label: 'Natural & thin', emoji: '🪶', tags: ['natural', 'ultra_thin'] },
      { key: 'textured', label: 'Textured sensation', emoji: '⚡', tags: ['texture'] },
      { key: 'longer', label: 'Longer-lasting', emoji: '⏳', tags: ['longer_lasting'] },
      { key: 'fun', label: 'Flavoured (fun)', emoji: '🍬', tags: ['flavoured', 'bubblegum'] },
    ],
  },
};

export const QUIZ_WEIGHTS = {
  bubblegum_ultra_thin: { ultra_thin: 3, natural: 3, bubblegum: 3, flavoured: 2 },
  chocolate_multi_textured: { texture: 4, chocolate: 3 },
  ultra_thin_extra_time: { ultra_thin: 3, longer_lasting: 4, natural: 1 },
};

export const QUIZ_MAX_RESULTS = 2;

/**
 * Rank products for a set of tags. Returns up to QUIZ_MAX_RESULTS entries
 * with a positive score, best first; an empty array means "view all".
 * `match` is relative to the top pick (which is always 100%).
 */
export function scoreQuiz(tags) {
  const ranked = Object.entries(QUIZ_WEIGHTS)
    .map(([key, weights]) => ({
      key,
      handle: QUIZ_PRODUCTS[key],
      score: tags.reduce((sum, t) => sum + (weights[t] ?? 0), 0),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, QUIZ_MAX_RESULTS);

  const top = ranked[0]?.score ?? 1;
  return ranked.map((r) => ({ ...r, match: Math.round((r.score / top) * 100) }));
}
