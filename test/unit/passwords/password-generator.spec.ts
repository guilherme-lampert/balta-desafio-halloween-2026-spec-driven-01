import { PasswordGenerator } from '../../../src/passwords/password-generator.js';
import { CHARACTER_GROUPS } from '../../../src/passwords/password-rules.js';

const ALLOWED_CHARACTERS = new Set(CHARACTER_GROUPS.join(''));

const SAMPLES_PER_LENGTH = 1000;

describe('PasswordGenerator', () => {
  const generator = new PasswordGenerator();

  describe('validateLength', () => {
    it.each([15, 129, 0, -1, 16.5])('throws for length %s', (length) => {
      expect(() => generator.validateLength(length)).toThrow(RangeError);
    });

    it.each([16, 128])('accepts length %s', (length) => {
      expect(() => generator.validateLength(length)).not.toThrow();
    });
  });

  describe('generate', () => {
    it.each([16, 17, 64, 128])(
      'generates %s-character passwords that follow every rule',
      (length) => {
        for (let i = 0; i < SAMPLES_PER_LENGTH; i++) {
          const password = generator.generate(length);

          expect(password).toHaveLength(length);
          expect(password).not.toMatch(/\s/);

          const characters = password.split('');

          for (const group of CHARACTER_GROUPS) {
            expect(
              characters.some((character) => group.includes(character)),
            ).toBe(true);
          }

          for (const character of characters) {
            expect(ALLOWED_CHARACTERS.has(character)).toBe(true);
          }
        }
      },
    );

    it('uses the default length of 16 when none is given', () => {
      expect(generator.generate()).toHaveLength(16);
    });
  });
});
