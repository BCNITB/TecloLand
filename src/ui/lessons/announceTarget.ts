import type { SessionTarget } from '../../core/lessons';
import { keyMessage, voice, type VoicePriority } from '../../core/voice';

/** Dice la tecla que toca. Antes de deletrear una palabra, la palabra entera. */
export function announceTarget(
  target: SessionTarget | null,
  lang: string | undefined,
  priority: VoicePriority,
) {
  if (!target) return;
  const word = target.kind !== 'key' && target.position === 0;
  if (word) void voice.say({ text: target.item, lang, repeatable: false }, priority);
  const message = keyMessage(target.key);
  if (message) void voice.say(message, word ? 'normal' : priority);
}
