import { defineExtensionMessaging } from '@webext-core/messaging';

import type { PreferencePatch, PreferencesResult } from './model';

export interface PreferencesProtocol {
  loadPreferences(): PreferencesResult;
  updatePreferences(data: { patch: PreferencePatch }): PreferencesResult;
  resetPreferences(): PreferencesResult;
}

export const { onMessage, sendMessage } = defineExtensionMessaging<PreferencesProtocol>();
