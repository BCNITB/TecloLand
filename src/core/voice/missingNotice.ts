import { getLocale, t } from '../../i18n';
import type { VoiceMessage } from './types';

interface Deps {
  isMissing: () => Promise<boolean>;
  say: (message: VoiceMessage) => void;
}

/** Se llama al empezar y al cambiar de perfil o de idioma: cada idioma tiene su voz. */
export function createMissingNotice({ isMissing, say }: Deps) {
  const warned = new Set<string>();
  return async (profileId: string | null): Promise<void> => {
    const id = `${getLocale()}/${profileId}`;
    if (!(await isMissing()) || warned.has(id)) return;
    warned.add(id);
    say({ text: t('settings.voiceChoice.missing'), repeatable: false });
  };
}
