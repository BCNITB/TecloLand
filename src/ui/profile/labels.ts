import { AVATARS, profiles, type AvatarId, type Profile } from '../../core/storage';
import { t } from '../../i18n';

export function displayName({ alias, avatarId }: Pick<Profile, 'alias' | 'avatarId'>): string {
  return alias === '' ? t(`avatar.${avatarId}`) : alias;
}

/** Mascota guía: el dibujo del perfil activo o, sin perfil, Teclo. */
export function guideId(): AvatarId {
  return profiles.get().active?.avatarId ?? AVATARS[0];
}
