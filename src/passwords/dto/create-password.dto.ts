import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { MAX_LENGTH, MIN_LENGTH } from '../password-rules.js';

export class CreatePasswordDto {
  @IsOptional()
  @IsInt()
  @Min(MIN_LENGTH)
  @Max(MAX_LENGTH)
  readonly length?: number;
}
