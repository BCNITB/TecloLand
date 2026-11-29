import { isMessageKey } from '../../i18n';
import type { VoiceKey } from '../voice/types';
import { GAMES, KINDS, STAGES, type Exercise, type Lesson } from './types';

type Json = Record<string, unknown>;

function fail(field: string): never {
  throw new Error(`Lección no válida: ${field}`);
}

function object(value: unknown, field: string): Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Json) : fail(field);
}

function text(value: unknown, field: string): string {
  return typeof value === 'string' && value !== '' ? value : fail(field);
}

function count(value: unknown, field: string): number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : fail(field);
}

function oneOf<T extends string>(options: readonly T[], value: unknown, field: string): T {
  return options.find((option) => option === value) ?? fail(field);
}

function list<T>(value: unknown, field: string, item: (value: unknown, field: string) => T): T[] {
  return Array.isArray(value) ? value.map((entry) => item(entry, field)) : fail(field);
}

function filled<T>(items: T[], field: string): T[] {
  return items.length > 0 ? items : fail(field);
}

function isVoiceKey(key: string): key is VoiceKey {
  return key.startsWith('voice.') && isMessageKey(key);
}

function exercise(value: unknown, field: string): Exercise {
  const raw = object(value, field);
  return {
    id: text(raw.id, `${field}.id`),
    kind: oneOf(KINDS, raw.kind, `${field}.kind`),
    items: filled(list(raw.items, `${field}.items`, text), `${field}.items`),
    repeat: count(raw.repeat, `${field}.repeat`),
  };
}

/** Comprueba un JSON de lección; lanza un error con el campo que falla. */
export function parseLesson(value: unknown): Lesson {
  const raw = object(value, 'lesson');
  if (raw.schemaVersion !== 1) fail('schemaVersion');
  const titleKey = text(raw.titleKey, 'titleKey');
  const introKey = text(raw.introKey, 'introKey');
  return {
    schemaVersion: 1,
    id: text(raw.id, 'id'),
    order: count(raw.order, 'order'),
    stage: oneOf(STAGES, raw.stage, 'stage'),
    titleKey: isMessageKey(titleKey) ? titleKey : fail('titleKey'),
    introKey: isVoiceKey(introKey) ? introKey : fail('introKey'),
    newKeys: list(raw.newKeys, 'newKeys', text),
    exercises: filled(list(raw.exercises, 'exercises', exercise), 'exercises'),
    unlock: { requires: list(object(raw.unlock, 'unlock').requires, 'unlock.requires', text) },
    games: list(raw.games, 'games', (game, field) => oneOf(GAMES, game, field)),
  };
}
