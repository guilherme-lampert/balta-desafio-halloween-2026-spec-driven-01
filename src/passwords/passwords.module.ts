import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PasswordEntity } from './entities/password.entity.js';
import { PasswordGenerator } from './password-generator.js';
import { PasswordsController } from './passwords.controller.js';
import { PasswordsService } from './passwords.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([PasswordEntity])],
  controllers: [PasswordsController],
  providers: [PasswordsService, PasswordGenerator],
})
export class PasswordsModule {}
