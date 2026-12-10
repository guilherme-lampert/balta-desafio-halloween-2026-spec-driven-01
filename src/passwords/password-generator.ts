import { MAX_LENGTH, MIN_LENGTH } from './password-rules.js';

export class PasswordGenerator {
  validateLength(length: number): void {
    if (
      !Number.isInteger(length) ||
      length < MIN_LENGTH ||
      length > MAX_LENGTH
    ) {
      throw new RangeError(
        `Password length must be an integer between ${MIN_LENGTH} and ${MAX_LENGTH}, received ${length}.`,
      );
    }
  }
}
