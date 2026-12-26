import {
  DEFAULT_PREFERENCES,
  mergePreferencePatch,
  normalizeStoredPreferences,
  parsePreferencePatch,
  type PreferenceError,
  type Preferences,
  type PreferencesResult,
} from './model';

export interface PreferencesStorage {
  read(): Promise<unknown>;
  write(preferences: Preferences): Promise<void>;
  remove(): Promise<void>;
}

export interface PreferencesRepository {
  load(): Promise<PreferencesResult>;
  update(patch: unknown): Promise<PreferencesResult>;
  reset(): Promise<PreferencesResult>;
}

const failure = (
  error: Exclude<PreferenceError, 'unauthorized-context'>,
  preferences: Preferences,
): PreferencesResult => ({
  ok: false,
  error,
  preferences,
});

const createSerialExecutor = () => {
  let pendingOperation: Promise<void> = Promise.resolve();

  return <T>(operation: () => Promise<T>): Promise<T> => {
    const result = pendingOperation.then(
      () => operation(),
      () => operation(),
    );

    pendingOperation = result.then(
      () => undefined,
      () => undefined,
    );

    return result;
  };
};

export function createPreferencesRepository(storage: PreferencesStorage): PreferencesRepository {
  const serialize = createSerialExecutor();

  const readCurrent = async (): Promise<PreferencesResult> => {
    try {
      return normalizeStoredPreferences(await storage.read());
    } catch {
      return failure('storage-read-failed', DEFAULT_PREFERENCES);
    }
  };

  const load = (): Promise<PreferencesResult> => serialize(readCurrent);

  const update = (patchValue: unknown): Promise<PreferencesResult> =>
    serialize(async () => {
      const current = await readCurrent();
      if (!current.ok) {
        return current;
      }

      const patch = parsePreferencePatch(patchValue);
      if (!patch) {
        return failure('invalid-patch', current.preferences);
      }

      const updated = mergePreferencePatch(current.preferences, patch);

      try {
        await storage.write(updated);
        return { ok: true, preferences: updated };
      } catch {
        return failure('storage-write-failed', current.preferences);
      }
    });

  const reset = (): Promise<PreferencesResult> =>
    serialize(async () => {
      const current = await readCurrent();
      if (!current.ok) {
        return current;
      }

      try {
        await storage.remove();
        return { ok: true, preferences: DEFAULT_PREFERENCES };
      } catch {
        return failure('storage-write-failed', current.preferences);
      }
    });

  return Object.freeze({ load, update, reset });
}
