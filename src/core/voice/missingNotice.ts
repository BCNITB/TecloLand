import { t, tIn, VOICE_LOCALE } from '../../i18n';
import type { VoiceMessage } from './types';

interface Deps {
  isMissing: () => Promise<boolean>;
  say: (message: VoiceMessage) => void;
}

/** Se llama al empezar y al cambiar de perfil. */
export function createMissingNotice({ isMissing, say }: Deps) {
  const warned = new Set<string | null>();
  return async (profileId: string | null): Promise<void> => {
    if (!(await isMissing()) || warned.has(profileId)) return;
    warned.add(profileId);
    const key = 'settings.voiceChoice.missing';
    say({ text: t(key), spoken: tIn(VOICE_LOCALE, key), repeatable: false });
  };
}
