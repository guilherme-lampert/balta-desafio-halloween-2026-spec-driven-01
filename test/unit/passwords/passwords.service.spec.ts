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

  return {
    saved,
    save,
    finishSave: () => resolveSave(),
    repository: { save } as unknown as Repository<PasswordEntity>,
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
});
