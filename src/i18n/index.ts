import es from './es.json' with { type: 'json' };

export type MessageKey = keyof typeof es;

export function isMessageKey(key: string): key is MessageKey {
  return Object.hasOwn(es, key);
}

export function t(key: MessageKey): string {
  return es[key];
}
