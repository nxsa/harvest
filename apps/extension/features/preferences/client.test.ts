import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { sendMessageMock } = vi.hoisted(() => ({ sendMessageMock: vi.fn() }));

vi.mock(import('./messaging'), () => ({ sendMessage: sendMessageMock }));

import {
  loadPreferences,
  resetPreferences,
  subscribePreferences,
  updatePreferences,
} from './client';
import { DEFAULT_PREFERENCES } from './model';

type TestStorageListener = (
  changes: Record<string, { newValue?: unknown }>,
  areaName: string,
) => void;

function stubBrowserStorage() {
  const listeners: TestStorageListener[] = [];
  const addListener = vi.fn((listener: TestStorageListener) => {
    listeners.push(listener);
  });
  const removeListener = vi.fn((listener: TestStorageListener) => {
    const index = listeners.indexOf(listener);
    if (index >= 0) {
      listeners.splice(index, 1);
    }
  });

  vi.stubGlobal('browser', {
    storage: {
      onChanged: { addListener, removeListener },
    },
  });

  return { listeners, addListener, removeListener };
}

describe('preferences client', () => {
  beforeEach(() => {
    sendMessageMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('AC-1 forwards a read request and returns its response', async () => {
    const response = { ok: true, preferences: DEFAULT_PREFERENCES } as const;
    sendMessageMock.mockResolvedValue(response);

    await expect(loadPreferences()).resolves.toEqual(response);
    expect(sendMessageMock).toHaveBeenCalledWith('loadPreferences');
  });

  it('AC-7 uses defaults when the background worker cannot be reached', async () => {
    sendMessageMock.mockRejectedValue(new Error('no receiver'));

    await expect(loadPreferences()).resolves.toEqual({
      ok: false,
      preferences: DEFAULT_PREFERENCES,
      error: 'worker-unavailable',
    });
  });

  it('AC-2 sends a typed partial update request', async () => {
    const response = {
      ok: true,
      preferences: { ...DEFAULT_PREFERENCES, panelWidthPx: 420 },
    } as const;
    sendMessageMock.mockResolvedValue(response);

    await expect(updatePreferences({ panelWidthPx: 420 })).resolves.toEqual(response);
    expect(sendMessageMock).toHaveBeenCalledWith('updatePreferences', {
      patch: { panelWidthPx: 420 },
    });
  });

  it('AC-3 sends a reset request', async () => {
    const response = { ok: true, preferences: DEFAULT_PREFERENCES } as const;
    sendMessageMock.mockResolvedValue(response);

    await expect(resetPreferences()).resolves.toEqual(response);
    expect(sendMessageMock).toHaveBeenCalledWith('resetPreferences');
  });

  it('AC-8 listens only to local preference changes and removes its listener', () => {
    const browserStorage = stubBrowserStorage();
    const listener = vi.fn();
    const unsubscribe = subscribePreferences(listener);
    const storageListener = browserStorage.listeners[0];

    expect(storageListener).toBeDefined();
    storageListener?.({ preferences: { newValue: DEFAULT_PREFERENCES } }, 'sync');
    storageListener?.({ unrelated: { newValue: true } }, 'local');
    expect(listener).not.toHaveBeenCalled();

    storageListener?.(
      { preferences: { newValue: { ...DEFAULT_PREFERENCES, colorFormat: 'hsl' } } },
      'local',
    );
    expect(listener).toHaveBeenCalledWith({
      ok: true,
      preferences: { ...DEFAULT_PREFERENCES, colorFormat: 'hsl' },
    });

    storageListener?.({ preferences: { newValue: undefined } }, 'local');
    expect(listener).toHaveBeenLastCalledWith({ ok: true, preferences: DEFAULT_PREFERENCES });

    unsubscribe();
    expect(browserStorage.removeListener).toHaveBeenCalledWith(storageListener);
    expect(browserStorage.addListener).toHaveBeenCalledOnce();
  });
});
