import { PasswordGenerator } from '../../../src/passwords/password-generator.js';

describe('PasswordGenerator', () => {
  describe('validateLength', () => {
    const generator = new PasswordGenerator();

    it.each([15, 129, 0, -1, 16.5])('throws for length %s', (length) => {
      expect(() => generator.validateLength(length)).toThrow(RangeError);
    });

    it.each([16, 128])('accepts length %s', (length) => {
      expect(() => generator.validateLength(length)).not.toThrow();
    });
  });
});
