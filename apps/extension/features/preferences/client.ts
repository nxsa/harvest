import { sendMessage } from './messaging';
import {
  DEFAULT_PREFERENCES,
  normalizeStoredPreferences,
  PREFERENCES_STORAGE_KEY,
  type PreferencePatch,
  type PreferencesResult,
} from './model';

const workerUnavailable = (): PreferencesResult => ({
  ok: false,
  preferences: DEFAULT_PREFERENCES,
  error: 'worker-unavailable',
});

export async function loadPreferences(): Promise<PreferencesResult> {
  try {
    return await sendMessage('loadPreferences');
  } catch {
    return workerUnavailable();
  }
}

export async function updatePreferences(patch: PreferencePatch): Promise<PreferencesResult> {
  try {
    return await sendMessage('updatePreferences', { patch });
  } catch {
    return workerUnavailable();
  }
}

export async function resetPreferences(): Promise<PreferencesResult> {
  try {
    return await sendMessage('resetPreferences');
  } catch {
    return workerUnavailable();
  }
}

export function subscribePreferences(listener: (result: PreferencesResult) => void): () => void {
  const onStorageChanged = (
    changes: Record<string, { newValue?: unknown }>,
    areaName: string,
  ): void => {
    if (areaName !== 'local') {
      return;
    }

    const change = changes[PREFERENCES_STORAGE_KEY];
    if (!change) {
      return;
    }

    listener(normalizeStoredPreferences(change.newValue));
  };

  browser.storage.onChanged.addListener(onStorageChanged);
  return () => browser.storage.onChanged.removeListener(onStorageChanged);
}
