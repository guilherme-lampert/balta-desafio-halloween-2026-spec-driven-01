import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { LoggerService } from '@nestjs/common';
import type { Request, Response } from 'express';
import { STATUS_CODES } from 'node:http';

export const PROBLEM_DETAILS_CONTENT_TYPE = 'application/problem+json';

const PROBLEM_TYPE = 'about:blank';
const VALIDATION_ERROR_DETAIL = 'A requisição contém dados inválidos.';
const INTERNAL_ERROR_DETAIL = 'Ocorreu um erro inesperado no servidor.';

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  errors?: string[];
}

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    const problem =
      exception instanceof HttpException
        ? this.fromHttpException(exception, request.url)
        : this.fromUnknownError(exception, request.url);

    response
      .status(problem.status)
      .type(PROBLEM_DETAILS_CONTENT_TYPE)
      .json(problem);
  }

  private fromHttpException(
    exception: HttpException,
    instance: string,
  ): ProblemDetails {
    const status = exception.getStatus();
    const message = this.extractMessage(exception);

    if (exception instanceof BadRequestException && Array.isArray(message)) {
      return {
        ...this.baseProblem(status, instance),
        detail: VALIDATION_ERROR_DETAIL,
        errors: message,
      };
    }

    return {
      ...this.baseProblem(status, instance),
      detail: typeof message === 'string' ? message : exception.message,
    };
  }

  private fromUnknownError(
    exception: unknown,
    instance: string,
  ): ProblemDetails {
    if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    } else {
      this.logger.error(String(exception));
    }

    return {
      ...this.baseProblem(HttpStatus.INTERNAL_SERVER_ERROR, instance),
      detail: INTERNAL_ERROR_DETAIL,
    };
  }

  private baseProblem(
    status: number,
    instance: string,
  ): Omit<ProblemDetails, 'detail'> {
    return {
      type: PROBLEM_TYPE,
      title: STATUS_CODES[status] ?? 'Unknown Error',
      status,
      instance,
    };
  }

  private extractMessage(
    exception: HttpException,
  ): string | string[] | undefined {
    const response = exception.getResponse();

    if (typeof response === 'string') {
      return response;
    }

    const { message } = response as { message?: unknown };

    if (typeof message === 'string') {
      return message;
    }

    if (
      Array.isArray(message) &&
      message.every((item) => typeof item === 'string')
    ) {
      return message;
    }

    return undefined;
  }
}
