import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createDatabaseOptions } from './database/database.options.js';
import { PasswordsModule } from './passwords/passwords.module.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => createDatabaseOptions(),
    }),
    PasswordsModule,
  ],
})
export class AppModule {}
