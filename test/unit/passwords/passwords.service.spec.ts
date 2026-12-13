import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { PasswordResponseDto } from '../../../src/passwords/dto/password-response.dto.js';
import { PasswordEntity } from '../../../src/passwords/entities/password.entity.js';
import { PasswordGenerator } from '../../../src/passwords/password-generator.js';
import { PasswordsService } from '../../../src/passwords/passwords.service.js';

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ISO_8601_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

function createFakeRepository() {
  const saved: PasswordEntity[] = [];
  let resolveSave: () => void = () => {};

  const save = vi.fn(async (entity: PasswordEntity) => {
    await new Promise<void>((resolve) => {
      resolveSave = resolve;
    });
    saved.push(entity);
    return entity;
  });

  const findOneBy = vi.fn(
    async ({ id }: { id: string }) =>
      saved.find((entity) => entity.id === id) ?? null,
  );

  return {
    saved,
    save,
    findOneBy,
    finishSave: () => resolveSave(),
    repository: { save, findOneBy } as unknown as Repository<PasswordEntity>,
  };
}

describe('PasswordsService', () => {
  let fake: ReturnType<typeof createFakeRepository>;
  let service: PasswordsService;

  beforeEach(() => {
    fake = createFakeRepository();
    service = new PasswordsService(fake.repository, new PasswordGenerator());
  });

  async function create(length?: number): Promise<PasswordResponseDto> {
    const pending = service.create(length);
    await vi.waitFor(() => expect(fake.save).toHaveBeenCalled());
    fake.finishSave();
    fake.save.mockClear();
    return pending;
  }

  describe('create', () => {
    it('generates a UUID v4 id', async () => {
      const result = await create();

      expect(result.id).toMatch(UUID_V4);
    });

    it('generates createdAt as an ISO 8601 UTC string', async () => {
      const result = await create();

      expect(result.createdAt).toMatch(ISO_8601_UTC);
      expect(new Date(result.createdAt).toISOString()).toBe(result.createdAt);
    });

    it('generates the password with the requested length', async () => {
      expect((await create()).password).toHaveLength(16);
      expect((await create(20)).password).toHaveLength(20);
    });

    it('saves the password before returning it', async () => {
      let settled = false;
      const pending = service.create().then((result) => {
        settled = true;
        return result;
      });

      await vi.waitFor(() => expect(fake.save).toHaveBeenCalledTimes(1));
      expect(settled).toBe(false);

      fake.finishSave();
      const result = await pending;

      expect(fake.saved).toHaveLength(1);
      expect(fake.saved[0]).toBeInstanceOf(PasswordEntity);
      expect(fake.saved[0]).toEqual({
        id: result.id,
        value: result.password,
        createdAt: result.createdAt,
      });
    });

    it('returns a PasswordResponseDto, not the entity', async () => {
      const result = await create();

      expect(result).toBeInstanceOf(PasswordResponseDto);
      expect(result).not.toBeInstanceOf(PasswordEntity);
      expect(Object.keys(result).sort()).toEqual([
        'createdAt',
        'id',
        'password',
      ]);
    });

    it('returns different ids for two calls (CA-09)', async () => {
      const first = await create();
      const second = await create();

      expect(first.id).not.toBe(second.id);
    });
  });

  describe('findById', () => {
    function storeEntity(): PasswordEntity {
      const entity = new PasswordEntity();
      entity.id = '3f1c2b9e-8a4d-4c6e-9b1a-2d7e5f0a1c3b';
      entity.value = 'aK9#mQ2!xZ7@pL4$';
      entity.createdAt = '2026-12-08T19:51:00.000Z';
      fake.saved.push(entity);
      return entity;
    }

    it('returns a PasswordResponseDto with the stored data for an existing id', async () => {
      const entity = storeEntity();

      const result = await service.findById(entity.id);

      expect(fake.findOneBy).toHaveBeenCalledWith({ id: entity.id });
      expect(result).toBeInstanceOf(PasswordResponseDto);
      expect(result).not.toBeInstanceOf(PasswordEntity);
      expect(result).toEqual({
        id: entity.id,
        password: entity.value,
        createdAt: entity.createdAt,
      });
    });

    it('throws NotFoundException for a nonexistent id (CB-08)', async () => {
      storeEntity();
      const missingId = '9b2d4e6f-1a3c-4b5d-8e7f-0a1b2c3d4e5f';

      await expect(service.findById(missingId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
