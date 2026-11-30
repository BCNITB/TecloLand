import type { MessageKey } from '../../i18n';

/** Clave de `es.json` de un texto hablado. */
export type VoiceKey = Extract<MessageKey, `voice.${string}`>;
type ClipOf<K> = K extends `voice.${infer C}` ? C : never;
/** Texto hablado de `es.json` sin el prefijo `voice.`; da nombre a su audio. */
export type ClipId = ClipOf<MessageKey>;

export interface VoiceMessage {
  /** Lo que se ve, en el idioma de la interfaz. */
  text: string;
  /** Idioma de `text`, si no es el de la interfaz; si es castellano, lo dice una voz en castellano. */
  lang?: string;
  /** Lo que dice una voz en castellano; si falta, `text`. Las de gl, ca y eu traducen `clips`. */
  spoken?: string;
  /** Audios que, seguidos, dicen el texto. Sin ellos se usa la síntesis. */
  clips?: readonly ClipId[];
  /** Falso en el feedback: «repetir» debe volver a decir la tecla, no el «¡Muy bien!». */
  repeatable?: boolean;
}

/** `urgent` corta y vacía la cola; `normal` espera turno; `low` solo suena si no hay nada. */
export type VoicePriority = 'urgent' | 'normal' | 'low';
export type VoiceChannel = 'audio' | 'speech' | 'text';

export interface VoiceEvent {
  id: number;
  text: string;
  lang?: string;
  channel: VoiceChannel;
}

export interface Prosody {
  rate: number;
  volume: number;
  pitch: number;
}

export interface VoiceEngine {
  channel: Exclude<VoiceChannel, 'text'>;
  canSpeak(message: VoiceMessage): Promise<boolean>;
  /** Falso si no pudo decirlo. Al abortar, debe callar en el acto. */
  speak(message: VoiceMessage, prosody: Prosody, signal: AbortSignal): Promise<boolean>;
  /** Se llama dentro del primer gesto del usuario. */
  unlock(): void;
}
