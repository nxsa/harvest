import { registerPreferencesHandlers } from '@/features/preferences/background';

export default defineBackground(() => {
  registerPreferencesHandlers();
});
