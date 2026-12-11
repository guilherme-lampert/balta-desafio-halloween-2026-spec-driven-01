import {
  ArgumentsHost,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import type { LoggerService } from '@nestjs/common';
import {
  PROBLEM_DETAILS_CONTENT_TYPE,
  ProblemDetailsFilter,
} from '../../../../src/common/filters/problem-details.filter.js';

function createLogger() {
  return {
    log: vi.fn<LoggerService['log']>(),
    error: vi.fn<LoggerService['error']>(),
    warn: vi.fn<LoggerService['warn']>(),
  } satisfies LoggerService;
}

function createHost(url: string) {
  const response = {
    status: vi.fn(),
    type: vi.fn(),
    json: vi.fn(),
  };
  response.status.mockReturnValue(response);
  response.type.mockReturnValue(response);
  response.json.mockReturnValue(response);

  const host = {
    switchToHttp: () => ({
      getRequest: () => ({ url }),
      getResponse: () => response,
    }),
  } as unknown as ArgumentsHost;

  return { host, response };
}

describe('ProblemDetailsFilter', () => {
  let logger: ReturnType<typeof createLogger>;
  let filter: ProblemDetailsFilter;

  beforeEach(() => {
    logger = createLogger();
    filter = new ProblemDetailsFilter(logger);
  });

  it('maps a validation BadRequestException to 400 with errors', () => {
    const { host, response } = createHost('/passwords');
    const exception = new BadRequestException([
      'length must not be less than 16',
    ]);

    filter.catch(exception, host);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.type).toHaveBeenCalledWith(PROBLEM_DETAILS_CONTENT_TYPE);
    expect(response.json).toHaveBeenCalledWith({
      type: 'about:blank',
      title: 'Bad Request',
      status: 400,
      detail: 'A requisição contém dados inválidos.',
      instance: '/passwords',
      errors: ['length must not be less than 16'],
    });
  });

  it('maps a BadRequestException with a single message to 400 using it as detail', () => {
    const { host, response } = createHost('/passwords/abc');
    const exception = new BadRequestException(
      'Validation failed (uuid v4 is expected)',
    );

    filter.catch(exception, host);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.type).toHaveBeenCalledWith(PROBLEM_DETAILS_CONTENT_TYPE);
    expect(response.json).toHaveBeenCalledWith({
      type: 'about:blank',
      title: 'Bad Request',
      status: 400,
      detail: 'Validation failed (uuid v4 is expected)',
      instance: '/passwords/abc',
    });
  });

  it('maps a NotFoundException to 404', () => {
    const id = '3f1c2b9e-8a4d-4c6e-9b1a-2d7e5f0a1c3b';
    const { host, response } = createHost(`/passwords/${id}`);
    const exception = new NotFoundException(
      `Senha com id '${id}' não encontrada.`,
    );

    filter.catch(exception, host);

    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.type).toHaveBeenCalledWith(PROBLEM_DETAILS_CONTENT_TYPE);
    expect(response.json).toHaveBeenCalledWith({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      detail: `Senha com id '${id}' não encontrada.`,
      instance: `/passwords/${id}`,
    });
  });

  it('keeps the original status of any other HttpException', () => {
    const { host, response } = createHost('/passwords');
    const exception = new ConflictException('Conflito de teste.');

    filter.catch(exception, host);

    expect(response.status).toHaveBeenCalledWith(409);
    expect(response.type).toHaveBeenCalledWith(PROBLEM_DETAILS_CONTENT_TYPE);
    expect(response.json).toHaveBeenCalledWith({
      type: 'about:blank',
      title: 'Conflict',
      status: 409,
      detail: 'Conflito de teste.',
      instance: '/passwords',
    });
  });

  it('maps any other error to 500 without the stack trace and logs it', () => {
    const { host, response } = createHost('/passwords');
    const error = new Error('database exploded');

    filter.catch(error, host);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.type).toHaveBeenCalledWith(PROBLEM_DETAILS_CONTENT_TYPE);
    expect(response.json).toHaveBeenCalledWith({
      type: 'about:blank',
      title: 'Internal Server Error',
      status: 500,
      detail: 'Ocorreu um erro inesperado no servidor.',
      instance: '/passwords',
    });

    const body = JSON.stringify(response.json.mock.calls[0][0]);
    expect(body).not.toContain('database exploded');
    expect(body).not.toContain(error.stack ?? '');
    expect(logger.error).toHaveBeenCalledWith('database exploded', error.stack);
  });
});
