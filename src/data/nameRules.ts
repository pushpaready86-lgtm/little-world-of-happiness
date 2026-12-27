import type { Branch } from '../types';

export const SPECIAL_NAME_ALLOWLIST: readonly string[] = Object.freeze([
  'likitha',
  'likhitha',
  'likita',
]);

/**
 * Normalizes the entered recipient name:
 * trim leading/trailing whitespace and convert to lowercase.
 */
export function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

/**
 * Deterministic seed for General Branch so every non-special name
 * (e.g., Bindu, Priya, Ananya) receives its own tailored visual color accent
 * and personalized greeting variation.
 */
export function getNameSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % 1000;
  }
  return Math.abs(hash);
}

/**
 * Validates that the visitor entered a non-empty name (after trimming whitespace).
 */
export function validateRecipientName(rawName: string): {
  valid: boolean;
  displayName: string;
  error: string | null;
} {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return {
      valid: false,
      displayName: '',
      error: 'Please enter your name to open this little world.',
    };
  }
  return {
    valid: true,
    displayName: trimmed,
    error: null,
  };
}

/**
 * Exact, case-insensitive allowlist check (no partial matching, startsWith, contains, or fuzzy logic).
 */
export function isSpecialName(name: string): boolean {
  const normalized = normalizeName(name);
  return SPECIAL_NAME_ALLOWLIST.includes(normalized);
}

/**
 * Determines which completely separate branch the visitor enters.
 */
export function selectBranch(name: string): Branch {
  return isSpecialName(name) ? 'special' : 'general';
}
