import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_PREFERENCES, type Preferences } from './model';
import { createPreferencesRepository, type PreferencesStorage } from './repository';

function createMemoryStorage(initialValue: unknown = undefined) {
  let value = initialValue;
  let failRead = false;
  let failWrite = false;
  let failRemove = false;

  const storage: PreferencesStorage = {
    read: vi.fn(async () => {
      if (failRead) {
        throw new Error('read failed');
      }
      return value;
    }),
    write: vi.fn(async (nextValue: Preferences) => {
      if (failWrite) {
        throw new Error('write failed');
      }
      value = nextValue;
    }),
    remove: vi.fn(async () => {
      if (failRemove) {
        throw new Error('remove failed');
      }
      value = undefined;
    }),
  };

  return {
    storage,
    value: () => value,
    failReads: () => {
      failRead = true;
    },
    failWrites: () => {
      failWrite = true;
    },
    failRemovals: () => {
      failRemove = true;
    },
  };
}

describe('createPreferencesRepository', () => {
  it('AC-1 returns defaults without writing them when storage is empty', async () => {
    const memory = createMemoryStorage();
    const repository = createPreferencesRepository(memory.storage);

    await expect(repository.load()).resolves.toEqual({
      ok: true,
      preferences: DEFAULT_PREFERENCES,
    });
    expect(memory.storage.write).not.toHaveBeenCalled();
  });

  it('AC-2 persists a partial update and preserves fields it did not name', async () => {
    const memory = createMemoryStorage();
    const repository = createPreferencesRepository(memory.storage);

    await expect(repository.update({ panelWidthPx: 420 })).resolves.toEqual({
      ok: true,
      preferences: { ...DEFAULT_PREFERENCES, panelWidthPx: 420 },
    });
    await expect(repository.load()).resolves.toEqual({
      ok: true,
      preferences: { ...DEFAULT_PREFERENCES, panelWidthPx: 420 },
    });
  });

  it('AC-2 serializes independent patches and lets the later same field update win', async () => {
    const memory = createMemoryStorage();
    const repository = createPreferencesRepository(memory.storage);

    await Promise.all([
      repository.update({ panelWidthPx: 420 }),
      repository.update({ colorFormat: 'hsl' }),
      repository.update({ panelWidthPx: 480 }),
    ]);

    expect(memory.value()).toEqual({
      ...DEFAULT_PREFERENCES,
      panelWidthPx: 480,
      colorFormat: 'hsl',
    });
  });

  it('AC-3 removes a corrupt version 1 record and resets idempotently', async () => {
    const memory = createMemoryStorage({
      ...DEFAULT_PREFERENCES,
      panelWidthPx: 'invalid',
    });
    const repository = createPreferencesRepository(memory.storage);

    await expect(repository.reset()).resolves.toEqual({
      ok: true,
      preferences: DEFAULT_PREFERENCES,
    });
    expect(memory.value()).toBeUndefined();
    await expect(repository.reset()).resolves.toEqual({
      ok: true,
      preferences: DEFAULT_PREFERENCES,
    });
  });

  it('AC-4 recovers stored fields without rewriting until a user changes a value', async () => {
    const memory = createMemoryStorage({
      ...DEFAULT_PREFERENCES,
      panelWidthPx: 900,
      colorFormat: 'rgb',
    });
    const repository = createPreferencesRepository(memory.storage);

    await expect(repository.load()).resolves.toEqual({
      ok: true,
      preferences: { ...DEFAULT_PREFERENCES, colorFormat: 'rgb' },
      warning: 'recovered-field',
    });
    expect(memory.storage.write).not.toHaveBeenCalled();

    await repository.update({ codeFormat: 'vue' });
    expect(memory.value()).toEqual({
      ...DEFAULT_PREFERENCES,
      colorFormat: 'rgb',
      codeFormat: 'vue',
    });
  });

  it('AC-5 rejects an invalid patch without changing stored values', async () => {
    const original = { ...DEFAULT_PREFERENCES, panelWidthPx: 400 };
    const memory = createMemoryStorage(original);
    const repository = createPreferencesRepository(memory.storage);

    await expect(repository.update({ panelWidthPx: 900 })).resolves.toEqual({
      ok: false,
      preferences: original,
      error: 'invalid-patch',
    });
    expect(memory.value()).toEqual(original);
    expect(memory.storage.write).not.toHaveBeenCalled();
  });

  it('AC-6 preserves unsupported schema records and refuses updates and reset', async () => {
    const futureRecord = { ...DEFAULT_PREFERENCES, schemaVersion: 2, futureValue: 'keep' };
    const memory = createMemoryStorage(futureRecord);
    const repository = createPreferencesRepository(memory.storage);

    await expect(repository.load()).resolves.toEqual({
      ok: false,
      preferences: DEFAULT_PREFERENCES,
      error: 'unsupported-schema',
    });
    await expect(repository.update({ panelWidthPx: 420 })).resolves.toEqual({
      ok: false,
      preferences: DEFAULT_PREFERENCES,
      error: 'unsupported-schema',
    });
    await expect(repository.reset()).resolves.toEqual({
      ok: false,
      preferences: DEFAULT_PREFERENCES,
      error: 'unsupported-schema',
    });
    expect(memory.value()).toEqual(futureRecord);
    expect(memory.storage.write).not.toHaveBeenCalled();
    expect(memory.storage.remove).not.toHaveBeenCalled();
  });

  it('AC-7 blocks update and reset when storage cannot be read', async () => {
    const memory = createMemoryStorage({ ...DEFAULT_PREFERENCES, panelWidthPx: 420 });
    memory.failReads();
    const repository = createPreferencesRepository(memory.storage);

    await expect(repository.update({ panelWidthPx: 480 })).resolves.toEqual({
      ok: false,
      preferences: DEFAULT_PREFERENCES,
      error: 'storage-read-failed',
    });
    await expect(repository.reset()).resolves.toEqual({
      ok: false,
      preferences: DEFAULT_PREFERENCES,
      error: 'storage-read-failed',
    });
    expect(memory.storage.write).not.toHaveBeenCalled();
    expect(memory.storage.remove).not.toHaveBeenCalled();
  });

  it('AC-7 keeps the last saved snapshot when a write or removal fails', async () => {
    const original = { ...DEFAULT_PREFERENCES, panelWidthPx: 420 };
    const memory = createMemoryStorage(original);
    const repository = createPreferencesRepository(memory.storage);

    memory.failWrites();
    await expect(repository.update({ panelWidthPx: 480 })).resolves.toEqual({
      ok: false,
      preferences: original,
      error: 'storage-write-failed',
    });
    expect(memory.value()).toEqual(original);

    memory.failRemovals();
    await expect(repository.reset()).resolves.toEqual({
      ok: false,
      preferences: original,
      error: 'storage-write-failed',
    });
    expect(memory.value()).toEqual(original);
  });
});
