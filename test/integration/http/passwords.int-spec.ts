import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../../../src/app.module.js';
import { configureApp } from '../../../src/app.setup.js';
import { PasswordEntity } from '../../../src/passwords/entities/password.entity.js';

vi.hoisted(() => {
  process.env.DB_PATH = ':memory:';
});

const PROBLEM_DETAILS_CONTENT_TYPE = /^application\/problem\+json/;

describe('/passwords', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  function countStoredPasswords(): Promise<number> {
    return app.get(DataSource).getRepository(PasswordEntity).count();
  }

  describe('POST /passwords', () => {
    it('returns 201 with a 16-character password when no body is sent (CA-01)', async () => {
      const response = await request(app.getHttpServer())
        .post('/passwords')
        .expect(201);

      expect(response.body).toEqual({
        id: expect.any(String),
        password: expect.any(String),
        createdAt: expect.any(String),
      });
      expect(response.body.password).toHaveLength(16);
    });

    it.each([16, 20, 128])(
      'returns 201 with a password of length %i (CA-02)',
      async (length) => {
        const response = await request(app.getHttpServer())
          .post('/passwords')
          .send({ length })
          .expect(201);

        expect(response.body.password).toHaveLength(length);
      },
    );

    it('returns different ids for two consecutive requests (CA-09)', async () => {
      const first = await request(app.getHttpServer())
        .post('/passwords')
        .expect(201);
      const second = await request(app.getHttpServer())
        .post('/passwords')
        .expect(201);

      expect(first.body.id).not.toEqual(second.body.id);
    });

    it.each([15, 129, '16', 'abc', 16.5])(
      'returns 400 in ProblemDetails and stores nothing for length %j (CA-05)',
      async (length) => {
        const response = await request(app.getHttpServer())
          .post('/passwords')
          .send({ length })
          .expect(400)
          .expect('Content-Type', PROBLEM_DETAILS_CONTENT_TYPE);

        expect(response.body).toEqual({
          type: 'about:blank',
          title: 'Bad Request',
          status: 400,
          detail: expect.any(String),
          instance: '/passwords',
          errors: expect.arrayContaining([expect.stringContaining('length')]),
        });
        expect(await countStoredPasswords()).toBe(0);
      },
    );
  });
});
