import { beforeEach, describe, expect, it, vi } from 'vitest';

const { handlers, onMessageMock } = vi.hoisted(() => {
  type IncomingMessage = { sender: { id?: string }; data?: unknown };
  const registeredHandlers = new Map<string, (message: IncomingMessage) => unknown>();

  return {
    handlers: registeredHandlers,
    onMessageMock: vi.fn((name: string, handler: (message: IncomingMessage) => unknown) => {
      registeredHandlers.set(name, handler);
    }),
  };
});

vi.mock(import('./messaging'), () => ({
  onMessage: onMessageMock as unknown as typeof import('./messaging').onMessage,
}));

import { DEFAULT_PREFERENCES, PREFERENCES_STORAGE_KEY } from './model';
import { registerPreferencesHandlers } from './background';

describe('registerPreferencesHandlers', () => {
  let storedValue: unknown;
  let get: ReturnType<typeof vi.fn>;
  let set: ReturnType<typeof vi.fn>;
  let remove: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    storedValue = undefined;
    handlers.clear();
    onMessageMock.mockClear();

    get = vi.fn(async (key: string) => (storedValue === undefined ? {} : { [key]: storedValue }));
    set = vi.fn(async (items: Record<string, unknown>) => {
      storedValue = items[PREFERENCES_STORAGE_KEY];
    });
    remove = vi.fn(async () => {
      storedValue = undefined;
    });

    vi.stubGlobal('browser', {
      runtime: { id: 'preferences-test-extension' },
      storage: { local: { get, set, remove } },
    });
  });

  it('AC-8 registers only the internal preferences operations', () => {
    registerPreferencesHandlers();

    expect([...handlers.keys()].sort()).toEqual([
      'loadPreferences',
      'resetPreferences',
      'updatePreferences',
    ]);
  });

  it('AC-8 rejects callers that do not belong to this extension', async () => {
    registerPreferencesHandlers();
    const handler = handlers.get('loadPreferences');

    expect(handler).toBeDefined();
    expect(handler?.({ sender: { id: 'another-extension' } })).toEqual({
      ok: false,
      error: 'unauthorized-context',
    });
    expect(get).not.toHaveBeenCalled();
  });

  it('AC-1 loads defaults from local storage for an authorized extension context', async () => {
    registerPreferencesHandlers();
    const handler = handlers.get('loadPreferences');

    expect(handler).toBeDefined();
    await expect(handler?.({ sender: { id: 'preferences-test-extension' } })).resolves.toEqual({
      ok: true,
      preferences: DEFAULT_PREFERENCES,
    });
    expect(get).toHaveBeenCalledWith(PREFERENCES_STORAGE_KEY);
  });

  it('AC-5 rejects invalid updates before writing local storage', async () => {
    registerPreferencesHandlers();
    const handler = handlers.get('updatePreferences');

    expect(handler).toBeDefined();
    await expect(
      handler?.({
        sender: { id: 'preferences-test-extension' },
        data: { patch: { panelWidthPx: 900 } },
      }),
    ).resolves.toMatchObject({ ok: false, error: 'invalid-patch' });
    expect(set).not.toHaveBeenCalled();
  });
});
