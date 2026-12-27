import type { SceneItem } from '../types';

/**
 * General six-scene New Year greeting for every name outside the special allowlist.
 * Contains zero private friendship story, college/exam/PDF references,
 * "best female friend" wording, name-meaning scene, or private letter.
 */
export const GENERAL_SCENES: readonly SceneItem[] = Object.freeze([
  {
    id: 1,
    numberLabel: '01',
    title: 'A Fresh Beginning',
    pose: 'wave',
    getBody: (recipientName: string) =>
      `${recipientName}, a new year is a fresh page filled with beautiful possibilities. May your next chapter begin with hope and a happy heart.`,
  },
  {
    id: 2,
    numberLabel: '02',
    title: 'Believe in Yourself',
    pose: 'peace',
    getBody: () =>
      'May you find the courage to try new things, the strength to overcome challenges and the confidence to believe in yourself.',
  },
  {
    id: 3,
    numberLabel: '03',
    title: 'Dreams Worth Chasing',
    pose: 'dreamy',
    getBody: () =>
      'May every dream you carry find a path forward, and may every small step bring you closer to something wonderful.',
  },
  {
    id: 4,
    numberLabel: '04',
    title: 'Kindness Everywhere',
    pose: 'heart',
    getBody: () =>
      'May your days be surrounded by kindness, genuine smiles and people who make life feel a little brighter.',
  },
  {
    id: 5,
    numberLabel: '05',
    title: 'Little Joyful Surprises',
    pose: 'smile',
    getBody: () =>
      'May unexpected moments bring laughter, new adventures and memories worth keeping.',
  },
  {
    id: 6,
    numberLabel: '06',
    title: 'A Year of Happiness',
    pose: 'wave',
    getBody: (recipientName: string) =>
      `${recipientName}, may 2027 bring you peace, good health, exciting opportunities and countless reasons to smile.`,
  },
]);
