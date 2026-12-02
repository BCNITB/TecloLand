import { settings } from '../settings';
import { createIdbRepository, DB_NAME } from './repository';
import { createProfileStore } from './store';

export { AVATARS, MAX_ALIAS, type AvatarId, type Profile, type ProfileLook } from './model';
export { MIN_BEST_ACCURACY, type SpeedBest } from './speedBests';
export { summarizeKeys } from './stats';
export type { ProfilesState } from './store';

const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(DB_NAME);

export const profiles = createProfileStore(
  createIdbRepository(() => window.indexedDB),
  { settings, onsaved: () => channel?.postMessage('saved') },
);

// Otra pestaña ha guardado. Si aquí no se puede guardar, lo de la memoria no se pisa.
channel?.addEventListener('message', () => {
  if (profiles.get().persistent) void profiles.reload();
});
