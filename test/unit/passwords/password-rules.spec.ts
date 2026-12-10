import {
  CHARACTER_GROUPS,
  DEFAULT_LENGTH,
  DIGIT_CHARACTERS,
  LOWERCASE_CHARACTERS,
  MAX_LENGTH,
  MIN_LENGTH,
  SPECIAL_CHARACTERS,
  UPPERCASE_CHARACTERS,
} from '../../../src/passwords/password-rules.js';

describe('password rules', () => {
  it('defines the length limits', () => {
    expect(MIN_LENGTH).toBe(16);
    expect(DEFAULT_LENGTH).toBe(16);
    expect(MAX_LENGTH).toBe(128);
  });

  it('defines exactly the special characters allowed', () => {
    const expected = '! @ # $ % ^ & * ( ) - _ = + [ ] { } ; : , . ? /'.split(
      ' ',
    );

    const actual = SPECIAL_CHARACTERS.split('');

    expect(actual.sort()).toEqual(expected.sort());
    expect(new Set(actual).size).toBe(actual.length);
  });

  it('defines the uppercase, lowercase and digit groups', () => {
    expect(UPPERCASE_CHARACTERS).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    expect(LOWERCASE_CHARACTERS).toBe('abcdefghijklmnopqrstuvwxyz');
    expect(DIGIT_CHARACTERS).toBe('0123456789');
  });

  it('groups the four character sets', () => {
    expect(CHARACTER_GROUPS).toEqual([
      UPPERCASE_CHARACTERS,
      LOWERCASE_CHARACTERS,
      DIGIT_CHARACTERS,
      SPECIAL_CHARACTERS,
    ]);
  });

  it.each(CHARACTER_GROUPS)('group %s has no whitespace', (group) => {
    expect(group).not.toMatch(/\s/);
  });
});
