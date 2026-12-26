import { describe, expect, it } from 'vitest';

import {
  DEFAULT_PREFERENCES,
  mergePreferencePatch,
  normalizeStoredPreferences,
  parsePreferencePatch,
} from './model';

describe('normalizeStoredPreferences', () => {
  it('AC-1 returns defaults when the preference record is missing', () => {
    expect(normalizeStoredPreferences(undefined)).toEqual({
      ok: true,
      preferences: DEFAULT_PREFERENCES,
    });
  });

  it('AC-1 preserves valid values from a version 1 record', () => {
    const stored = {
      schemaVersion: 1,
      panelWidthPx: 420,
      colorFormat: 'hsl',
      codeFormat: 'vue',
      lastColorTool: 'pixelPicker',
    };

    expect(normalizeStoredPreferences(stored)).toEqual({
      ok: true,
      preferences: stored,
    });
  });

  it('AC-4 recovers only invalid fields and reports a warning', () => {
    const result = normalizeStoredPreferences({
      schemaVersion: 1,
      panelWidthPx: 900,
      colorFormat: 'hsl',
      codeFormat: 'vue',
      lastColorTool: 'pixelPicker',
    });

    expect(result).toEqual({
      ok: true,
      preferences: {
        ...DEFAULT_PREFERENCES,
        colorFormat: 'hsl',
        codeFormat: 'vue',
        lastColorTool: 'pixelPicker',
      },
      warning: 'recovered-field',
    });
  });

  it.each([
    { name: 'future schema version', value: { schemaVersion: 2 } },
    { name: 'missing schema version', value: { panelWidthPx: 420 } },
    { name: 'noninteger schema version', value: { schemaVersion: 1.5 } },
    { name: 'zero schema version', value: { schemaVersion: 0 } },
    { name: 'array record', value: [] },
    { name: 'null record', value: null },
  ])('AC-6 rejects a $name without changing it', ({ value }) => {
    expect(normalizeStoredPreferences(value)).toEqual({
      ok: false,
      preferences: DEFAULT_PREFERENCES,
      error: 'unsupported-schema',
    });
  });
});

describe('parsePreferencePatch', () => {
  it('AC-2 accepts a valid partial update', () => {
    expect(parsePreferencePatch({ panelWidthPx: 420, colorFormat: 'rgb' })).toEqual({
      panelWidthPx: 420,
      colorFormat: 'rgb',
    });
  });

  it.each([
    { name: 'an empty patch', value: {} },
    { name: 'an unknown key', value: { theme: 'dark' } },
    { name: 'a schema version update', value: { schemaVersion: 2 } },
    { name: 'a nonobject value', value: null },
  ])('AC-5 rejects $name', ({ value }) => {
    expect(parsePreferencePatch(value)).toBeUndefined();
  });

  it.each([
    { name: 'a width below the range', value: { panelWidthPx: 279 } },
    { name: 'a width above the range', value: { panelWidthPx: 641 } },
    { name: 'a fractional width', value: { panelWidthPx: 360.5 } },
    { name: 'an unsupported color format', value: { colorFormat: 'cmyk' } },
    { name: 'an unsupported code format', value: { codeFormat: 'elementor' } },
    { name: 'an unsupported color tool', value: { lastColorTool: 'history' } },
  ])('AC-5 rejects $name', ({ value }) => {
    expect(parsePreferencePatch(value)).toBeUndefined();
  });
});

describe('mergePreferencePatch', () => {
  it('AC-2 preserves unrelated values and the schema version', () => {
    expect(mergePreferencePatch(DEFAULT_PREFERENCES, { panelWidthPx: 420 })).toEqual({
      ...DEFAULT_PREFERENCES,
      panelWidthPx: 420,
    });
  });
});
