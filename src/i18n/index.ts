import es from './es.json' with { type: 'json' };

export type MessageKey = keyof typeof es;

export function t(key: MessageKey): string {
  return es[key];
}
