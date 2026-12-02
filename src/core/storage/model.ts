import type { KeyStat, LessonProgress, ProgressMap, SessionResult } from '../lessons';
import { GAMES } from '../lessons/types';
import { applyResult } from '../lessons/progress';
import { LOCALES, type Locale } from '../../i18n/locale';
import { inAlbum, type CreatureId } from '../rewards/creatures';
import {
  addRewards,
  COLLECTIBLES,
  computeRewards,
  type GameName,
  type GameRecord,
  NO_REWARDS,
  type RewardGain,
  type Rewards,
} from '../rewards/rewards';
import { parseSpeedBests, type SpeedBests } from './speedBests';

/** El primero es el de quien no elige. El dibujo elegido es también la mascota guía. */
// prettier-ignore
export const AVATARS = [
  'teclo', 'robot', 'hummingbird', 'cat', 'dog', 'fox', 'panda', 'frog', 'owl', 'turtle', 'octopus',
] as const;
export type AvatarId = (typeof AVATARS)[number];
export const MAX_ALIAS = 20;

export interface Profile {
  readonly schemaVersion: 2;
  readonly id: string;
  /** Vacío: se muestra el nombre del dibujo. */
  readonly alias: string;
  readonly avatarId: AvatarId;
  readonly createdAt: string;
  /** Separado por idioma; las teclas y los premios son comunes. */
  readonly progress: Readonly<Partial<Record<Locale, ProgressMap>>>;
  readonly keyStats: Readonly<Record<string, KeyStat>>;
  readonly rewards: Rewards;
  /** Todas las lecciones abiertas, en todos los idiomas. */
  readonly unlockedAll: boolean;
  /** Mejor prueba de velocidad por idioma. */
  readonly speedBests: SpeedBests;
}

export type ProfileLook = Pick<Profile, 'alias' | 'avatarId'>;

export function cleanAlias(alias: string): string {
  const text = alias.normalize('NFC').replace(/\s+/g, ' ').trim();
  return [...text].slice(0, MAX_ALIAS).join('').trim();
}

export function newProfile(look: ProfileLook, now: Date): Profile {
  return {
    schemaVersion: 2,
    // `crypto.randomUUID` no existe sin HTTPS (p. ej. en la red del colegio).
    id: `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    alias: cleanAlias(look.alias),
    avatarId: look.avatarId,
    createdAt: now.toISOString(),
    progress: {},
    keyStats: {},
    rewards: NO_REWARDS,
    unlockedAll: false,
    speedBests: {},
  };
}

function addKeyStats(old: Profile['keyStats'], added: SessionResult['keys']): Profile['keyStats'] {
  const merged = new Map(Object.entries(old));
  for (const [key, { hits, misses, totalMs }] of Object.entries(added)) {
    const before = merged.get(key);
    merged.set(key, {
      hits: (before?.hits ?? 0) + hits,
      misses: (before?.misses ?? 0) + misses,
      totalMs: (before?.totalMs ?? 0) + totalMs,
    });
  }
  return Object.fromEntries(merged);
}

/** El juego, o la lección. */
export type PlaySource = 'lesson' | GameName;

/** Los juegos dan estrellas y cuentan teclas, pero no completan la lección. */
export function applyPlay(
  profile: Profile,
  result: SessionResult,
  source: PlaySource,
  now: Date,
  locale: Locale,
  made: readonly CreatureId[] = [],
): { profile: Profile; gain: RewardGain } {
  const { rewards, gain } = addRewards(
    profile.rewards,
    computeRewards(result),
    made,
    source === 'lesson' ? undefined : source,
  );
  const progress =
    source === 'lesson'
      ? {
          ...profile.progress,
          [locale]: applyResult(profile.progress[locale] ?? {}, result, now.toISOString()),
        }
      : profile.progress;
  const keyStats = addKeyStats(profile.keyStats, result.keys);
  return { profile: { ...profile, progress, keyStats, rewards }, gain };
}

type Json = Record<string, unknown>;

function object(value: unknown): Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Json) : {};
}

function amount(value: unknown, max = Number.MAX_SAFE_INTEGER): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function mapValues<T>(value: unknown, parse: (entry: Json) => T): Record<string, T> {
  return Object.fromEntries(Object.entries(object(value)).map(([key, entry]) => [key, parse(object(entry))]));
}

function parseLessonProgress(raw: Json): LessonProgress {
  return {
    completed: raw.completed === true,
    bestAccuracy: amount(raw.bestAccuracy, 1),
    bestCpm: amount(raw.bestCpm),
    attempts: amount(raw.attempts),
    lastPlayedAt: text(raw.lastPlayedAt),
  };
}

/** La versión 1 no separaba el progreso: era todo en castellano. */
function parseProgress(raw: Json): Profile['progress'] {
  const progress: Json = raw.schemaVersion === 1 ? { es: raw.progress } : object(raw.progress);
  return Object.fromEntries(
    LOCALES.filter((locale) => Object.hasOwn(progress, locale)).map((locale) => [
      locale,
      mapValues(progress[locale], parseLessonProgress),
    ]),
  );
}

function parseGames(value: unknown): Rewards['games'] {
  const raw = object(value);
  const entries = GAMES.flatMap((game): [GameName, GameRecord][] => {
    const { plays, best } = object(raw[game]);
    if (best !== 1 && best !== 2 && best !== 3) return [];
    return [[game, { plays: Math.max(1, Math.floor(amount(plays))), best }]];
  });
  return Object.fromEntries(entries);
}

/** Lo dañado vuelve a su valor inicial; `null` si no es un perfil que se entienda. */
export function parseProfile(value: unknown): Profile | null {
  const raw = object(value);
  if (raw.schemaVersion !== 1 && raw.schemaVersion !== 2) return null;
  if (typeof raw.id !== 'string' || raw.id === '') return null;
  const rewards = object(raw.rewards);
  const owned: unknown[] = Array.isArray(rewards.collectibles) ? rewards.collectibles : [];
  const album: unknown[] = Array.isArray(rewards.creatures) ? rewards.creatures : [];
  return {
    schemaVersion: 2,
    id: raw.id,
    alias: cleanAlias(text(raw.alias)),
    avatarId: AVATARS.find((id) => id === raw.avatarId) ?? AVATARS[0],
    createdAt: text(raw.createdAt),
    progress: parseProgress(raw),
    keyStats: mapValues(raw.keyStats, ({ hits, misses, totalMs }) => ({
      hits: amount(hits),
      misses: amount(misses),
      totalMs: amount(totalMs),
    })),
    rewards: {
      stars: Math.floor(amount(rewards.stars)),
      collectibles: COLLECTIBLES.map(({ id }) => id).filter((id) => owned.includes(id)),
      creatures: inAlbum(album),
      games: parseGames(rewards.games),
    },
    unlockedAll: raw.unlockedAll === true,
    speedBests: parseSpeedBests(raw.speedBests),
  };
}
