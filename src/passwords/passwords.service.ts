import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { PasswordResponseDto } from './dto/password-response.dto.js';
import { PasswordEntity } from './entities/password.entity.js';
import { PasswordGenerator } from './password-generator.js';

@Injectable()
export class PasswordsService {
  constructor(
    @InjectRepository(PasswordEntity)
    private readonly passwordsRepository: Repository<PasswordEntity>,
    private readonly passwordGenerator: PasswordGenerator,
  ) {}

  async create(length?: number): Promise<PasswordResponseDto> {
    const entity = new PasswordEntity();
    entity.id = randomUUID();
    entity.value = this.passwordGenerator.generate(length);
    entity.createdAt = new Date().toISOString();

    const saved = await this.passwordsRepository.save(entity);

    return new PasswordResponseDto(saved.id, saved.value, saved.createdAt);
  }
}
