import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { createDatabaseOptions } from './database/database.options.js';
import { PasswordsModule } from './passwords/passwords.module.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => createDatabaseOptions(),
    }),
    PasswordsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
