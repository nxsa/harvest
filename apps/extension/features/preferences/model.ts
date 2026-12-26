export const PREFERENCES_STORAGE_KEY = 'preferences';
export const PREFERENCES_SCHEMA_VERSION = 1 as const;

export type ColorFormat = 'hex' | 'rgb' | 'hsl';
export type CodeFormat = 'react' | 'vue' | 'html' | 'tailwind';
export type LastColorTool = 'pageColors' | 'pixelPicker' | 'imagePalette';

export interface Preferences {
  readonly schemaVersion: typeof PREFERENCES_SCHEMA_VERSION;
  readonly panelWidthPx: number;
  readonly colorFormat: ColorFormat;
  readonly codeFormat: CodeFormat;
  readonly lastColorTool: LastColorTool;
}

export interface PreferencePatch {
  panelWidthPx?: number;
  colorFormat?: ColorFormat;
  codeFormat?: CodeFormat;
  lastColorTool?: LastColorTool;
}

export type PreferenceWarning = 'recovered-field';

export type PreferenceError =
  | 'invalid-patch'
  | 'storage-read-failed'
  | 'storage-write-failed'
  | 'unsupported-schema'
  | 'worker-unavailable'
  | 'unauthorized-context';

export type PreferencesResult =
  | { ok: true; preferences: Preferences; warning?: PreferenceWarning }
  | {
      ok: false;
      preferences: Preferences;
      error: Exclude<PreferenceError, 'unauthorized-context'>;
    }
  | { ok: false; error: 'unauthorized-context' };

export const DEFAULT_PREFERENCES: Preferences = Object.freeze({
  schemaVersion: PREFERENCES_SCHEMA_VERSION,
  panelWidthPx: 360,
  colorFormat: 'hex',
  codeFormat: 'react',
  lastColorTool: 'pageColors',
});

const colorFormats: readonly ColorFormat[] = ['hex', 'rgb', 'hsl'];
const codeFormats: readonly CodeFormat[] = ['react', 'vue', 'html', 'tailwind'];
const lastColorTools: readonly LastColorTool[] = ['pageColors', 'pixelPicker', 'imagePalette'];

type StoredPreferences = Record<string, unknown>;

const isPlainRecord = (value: unknown): value is StoredPreferences => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

const isPanelWidth = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 280 && value <= 640;

const isColorFormat = (value: unknown): value is ColorFormat =>
  typeof value === 'string' && colorFormats.includes(value as ColorFormat);

const isCodeFormat = (value: unknown): value is CodeFormat =>
  typeof value === 'string' && codeFormats.includes(value as CodeFormat);

const isLastColorTool = (value: unknown): value is LastColorTool =>
  typeof value === 'string' && lastColorTools.includes(value as LastColorTool);

const defaultSnapshot = (): Preferences => Object.freeze({ ...DEFAULT_PREFERENCES });

const unsupportedSchema = (): PreferencesResult => ({
  ok: false,
  preferences: defaultSnapshot(),
  error: 'unsupported-schema',
});

export function normalizeStoredPreferences(value: unknown): PreferencesResult {
  if (value === undefined) {
    return { ok: true, preferences: defaultSnapshot() };
  }

  if (!isPlainRecord(value)) {
    return unsupportedSchema();
  }

  const schemaVersion = value.schemaVersion;
  if (schemaVersion !== PREFERENCES_SCHEMA_VERSION || !Number.isInteger(schemaVersion)) {
    return unsupportedSchema();
  }

  const panelWidthPx = isPanelWidth(value.panelWidthPx)
    ? value.panelWidthPx
    : DEFAULT_PREFERENCES.panelWidthPx;
  const colorFormat = isColorFormat(value.colorFormat)
    ? value.colorFormat
    : DEFAULT_PREFERENCES.colorFormat;
  const codeFormat = isCodeFormat(value.codeFormat)
    ? value.codeFormat
    : DEFAULT_PREFERENCES.codeFormat;
  const lastColorTool = isLastColorTool(value.lastColorTool)
    ? value.lastColorTool
    : DEFAULT_PREFERENCES.lastColorTool;
  const hasRecoveredField =
    !isPanelWidth(value.panelWidthPx) ||
    !isColorFormat(value.colorFormat) ||
    !isCodeFormat(value.codeFormat) ||
    !isLastColorTool(value.lastColorTool);
  const preferences: Preferences = Object.freeze({
    schemaVersion: PREFERENCES_SCHEMA_VERSION,
    panelWidthPx,
    colorFormat,
    codeFormat,
    lastColorTool,
  });

  return hasRecoveredField
    ? { ok: true, preferences, warning: 'recovered-field' }
    : { ok: true, preferences };
}

export function parsePreferencePatch(value: unknown): PreferencePatch | undefined {
  if (!isPlainRecord(value)) {
    return undefined;
  }

  const keys = Object.keys(value);
  if (keys.length === 0) {
    return undefined;
  }

  const patch: PreferencePatch = {};

  for (const key of keys) {
    switch (key) {
      case 'panelWidthPx': {
        const panelWidthPx = value[key];
        if (!isPanelWidth(panelWidthPx)) {
          return undefined;
        }
        patch.panelWidthPx = panelWidthPx;
        break;
      }
      case 'colorFormat': {
        const colorFormat = value[key];
        if (!isColorFormat(colorFormat)) {
          return undefined;
        }
        patch.colorFormat = colorFormat;
        break;
      }
      case 'codeFormat': {
        const codeFormat = value[key];
        if (!isCodeFormat(codeFormat)) {
          return undefined;
        }
        patch.codeFormat = codeFormat;
        break;
      }
      case 'lastColorTool': {
        const lastColorTool = value[key];
        if (!isLastColorTool(lastColorTool)) {
          return undefined;
        }
        patch.lastColorTool = lastColorTool;
        break;
      }
      default:
        return undefined;
    }
  }

  return Object.freeze(patch);
}

export function mergePreferencePatch(
  preferences: Preferences,
  patch: PreferencePatch,
): Preferences {
  return Object.freeze({ ...preferences, ...patch });
}
