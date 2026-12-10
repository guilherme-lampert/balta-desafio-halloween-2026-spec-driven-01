import { randomInt } from 'node:crypto';
import {
  CHARACTER_GROUPS,
  DEFAULT_LENGTH,
  MAX_LENGTH,
  MIN_LENGTH,
} from './password-rules.js';

const ALL_CHARACTERS = CHARACTER_GROUPS.join('');

export class PasswordGenerator {
  generate(length: number = DEFAULT_LENGTH): string {
    this.validateLength(length);

    const characters = CHARACTER_GROUPS.map((group) => this.pick(group));

    while (characters.length < length) {
      characters.push(this.pick(ALL_CHARACTERS));
    }

    this.shuffle(characters);

    return characters.join('');
  }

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

  private pick(characters: string): string {
    return characters[randomInt(characters.length)];
  }

  private shuffle(characters: string[]): void {
    for (let i = characters.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [characters[i], characters[j]] = [characters[j], characters[i]];
    }
  }
}
