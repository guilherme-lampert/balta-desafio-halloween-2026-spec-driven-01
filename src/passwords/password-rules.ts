export const MIN_LENGTH = 16;

export const DEFAULT_LENGTH = 16;

export const MAX_LENGTH = 128;

export const UPPERCASE_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const LOWERCASE_CHARACTERS = 'abcdefghijklmnopqrstuvwxyz';

export const DIGIT_CHARACTERS = '0123456789';

export const SPECIAL_CHARACTERS = '!@#$%^&*()-_=+[]{};:,.?/';

export const CHARACTER_GROUPS = [
  UPPERCASE_CHARACTERS,
  LOWERCASE_CHARACTERS,
  DIGIT_CHARACTERS,
  SPECIAL_CHARACTERS,
] as const;
