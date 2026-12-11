import { Logger, ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { ProblemDetailsFilter } from './common/filters/problem-details.filter.js';

export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );
  app.useGlobalFilters(
    new ProblemDetailsFilter(new Logger(ProblemDetailsFilter.name)),
  );
}
