import { onMessage } from './messaging';
import { PREFERENCES_STORAGE_KEY } from './model';
import { createPreferencesRepository, type PreferencesStorage } from './repository';

const storage: PreferencesStorage = {
  async read() {
    const stored = await browser.storage.local.get(PREFERENCES_STORAGE_KEY);
    return stored[PREFERENCES_STORAGE_KEY];
  },
  async write(preferences) {
    await browser.storage.local.set({ [PREFERENCES_STORAGE_KEY]: preferences });
  },
  async remove() {
    await browser.storage.local.remove(PREFERENCES_STORAGE_KEY);
  },
};

export function registerPreferencesHandlers(): void {
  const repository = createPreferencesRepository(storage);

  onMessage('loadPreferences', ({ sender }) => {
    if (sender.id !== browser.runtime.id) {
      return { ok: false, error: 'unauthorized-context' };
    }
    return repository.load();
  });

  onMessage('updatePreferences', ({ data, sender }) => {
    if (sender.id !== browser.runtime.id) {
      return { ok: false, error: 'unauthorized-context' };
    }
    return repository.update(data.patch);
  });

  onMessage('resetPreferences', ({ sender }) => {
    if (sender.id !== browser.runtime.id) {
      return { ok: false, error: 'unauthorized-context' };
    }
    return repository.reset();
  });
}
