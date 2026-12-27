import { describe, expect, it } from 'vitest';
import {
  getNameSeed,
  isSpecialName,
  normalizeName,
  selectBranch,
  validateRecipientName,
} from './nameRules';
import { GENERAL_SCENES } from './generalScenes';
import { getGeneralThemeForName } from './generalThemes';
import { SPECIAL_CHAPTERS } from './specialChapters';

describe('nameRules exact allowlist and deterministic seed', () => {
  it('normalizes whitespace and case', () => {
    expect(normalizeName('  Likitha  ')).toBe('likitha');
    expect(normalizeName('\tLIKITHA\n')).toBe('likitha');
  });

  it('matches all three approved spellings case-insensitively with trimming', () => {
    const approved = [
      'Likitha',
      'LIKITHA',
      ' Likitha ',
      'Likhitha',
      'LIKHITHA',
      '  Likhitha  ',
      'Likita',
      'LIKITA',
      '  likita ',
    ];
    for (const sample of approved) {
      expect(isSpecialName(sample)).toBe(true);
      expect(selectBranch(sample)).toBe('special');
    }
  });

  it('rejects partial matches, aliases, typos, and other names', () => {
    const nonApproved = [
      'Bindu',
      'Ananya',
      'Priya',
      'Charan',
      'Liki',
      'Likith',
      'Likitha1',
      'Likitha S',
      'My Likitha',
      'Likithaa',
      '',
      '   ',
      '<script>alert(1)</script>',
    ];
    for (const sample of nonApproved) {
      expect(isSpecialName(sample)).toBe(false);
      expect(selectBranch(sample)).toBe('general');
    }
  });

  it('computes deterministic name seed and distinct general themes', () => {
    expect(getNameSeed('bindu')).toBe(getNameSeed('bindu'));
    const names = ['Bindu', 'Ananya', 'Priya', 'Meera'];
    const themeIds = new Set(names.map((n) => getGeneralThemeForName(n).id));
    expect(themeIds.size).toBeGreaterThanOrEqual(2);
  });

  it('rejects blank or whitespace-only names during form validation', () => {
    expect(validateRecipientName('').valid).toBe(false);
    expect(validateRecipientName('    ').valid).toBe(false);
    expect(validateRecipientName('  Ananya  ')).toEqual({
      valid: true,
      displayName: 'Ananya',
      error: null,
    });
  });
});

describe('v2 privacy boundary and unique tracks', () => {
  it('keeps special branch with 6 unique stations and track directions', () => {
    expect(SPECIAL_CHAPTERS).toHaveLength(6);
    const directions = new Set(SPECIAL_CHAPTERS.map((c) => c.trackDirection));
    const reveals = new Set(SPECIAL_CHAPTERS.map((c) => c.revealMechanic));
    expect(directions.size).toBe(6);
    expect(reveals.size).toBe(6);
  });

  it('keeps general branch with 6 scenes and zero private references', () => {
    expect(GENERAL_SCENES).toHaveLength(6);
    const forbidden = [
      'college',
      'intermediate',
      'degree',
      'exam',
      'semester',
      'pdf',
      'best female friend',
      'private letter',
    ];
    const combinedText = GENERAL_SCENES.map(
      (scene) => `${scene.title} ${scene.getBody('Ananya')}`
    )
      .join(' ')
      .toLowerCase();

    for (const word of forbidden) {
      expect(combinedText).not.toContain(word);
    }
  });
});
