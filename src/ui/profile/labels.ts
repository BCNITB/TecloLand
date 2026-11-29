import type { CollectibleId } from '../../core/rewards/rewards';
import type { AvatarId, Profile } from '../../core/storage';
import { t } from '../../i18n';

// Dibujos provisionales hasta las ilustraciones de la Etapa 9; siempre llevan su nombre al lado.
const AVATAR_EMOJI: Record<AvatarId, string> = {
  cat: '🐱',
  dog: '🐶',
  fox: '🦊',
  panda: '🐼',
  frog: '🐸',
  owl: '🦉',
  turtle: '🐢',
  octopus: '🐙',
};

const STICKER_EMOJI: Record<CollectibleId, string> = {
  sun: '☀️',
  flower: '🌻',
  butterfly: '🦋',
  kite: '🪁',
  rainbow: '🌈',
  boat: '⛵',
  train: '🚂',
  guitar: '🎸',
  dolphin: '🐬',
  balloon: '🎈',
  rocket: '🚀',
  planet: '🪐',
};

export function avatarEmoji(id: AvatarId): string {
  return AVATAR_EMOJI[id];
}

export function stickerEmoji(id: CollectibleId): string {
  return STICKER_EMOJI[id];
}

export function displayName({ alias, avatarId }: Pick<Profile, 'alias' | 'avatarId'>): string {
  return alias === '' ? t(`avatar.${avatarId}`) : alias;
}
