import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { PORT } from './config/app.config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(PORT);
}
await bootstrap();
