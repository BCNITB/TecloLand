import type { ClipId, Prosody, VoiceEngine } from './types';

export interface AudioDeps {
  baseUrl: string; // con barra final
  fetch: (url: string) => Promise<Response>;
  createAudio: () => HTMLAudioElement;
  createUrl: (blob: Blob) => string;
  /** El de la interfaz. */
  locale: () => string;
}

type Files = ReadonlyMap<string, string>;

/** Solo hay audios grabados en castellano. */
export const AUDIO_LOCALE = 'es';
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';

/** Lee el manifest; solo admite rutas relativas dentro de la carpeta de audios. */
export function parseManifest(raw: unknown): Files {
  const files = typeof raw === 'object' && raw !== null && 'files' in raw ? raw.files : null;
  if (typeof files !== 'object' || files === null) return new Map();
  const entries = Object.entries(files).filter(
    (entry): entry is [string, string] =>
      typeof entry[1] === 'string' && /^[a-z]+\/[\w-]+\.(mp3|m4a)$/.test(entry[1]),
  );
  return new Map(entries);
}

export function createAudioEngine(deps: AudioDeps): VoiceEngine {
  let manifest: Promise<Files> | null = null;
  let element: HTMLAudioElement | null = null;
  const urls = new Map<string, Promise<string>>();

  // Siempre el mismo elemento: en iOS queda desbloqueado tras el primer gesto.
  const audio = () => (element ??= deps.createAudio());

  async function get(path: string): Promise<Response> {
    const response = await deps.fetch(deps.baseUrl + path);
    if (!response.ok) throw new Error(`Audio no disponible: ${path}`);
    return response;
  }

  const files = () =>
    (manifest ??= get('manifest.json')
      .then((response) => response.json())
      .then(parseManifest)
      .catch(() => new Map<string, string>()));

  // Como blob: el precaché no sirve peticiones parciales (Range), que Safari exige.
  async function load(id: ClipId): Promise<string> {
    const path = (await files()).get(id);
    if (path === undefined) throw new Error(`Falta el audio ${id}`);
    let url = urls.get(path);
    if (!url) {
      url = get(path)
        .then((response) => response.blob())
        .then(deps.createUrl);
      url.catch(() => urls.delete(path));
      urls.set(path, url);
    }
    return url;
  }

  function playUrl(url: string, { rate, volume }: Prosody, signal: AbortSignal): Promise<boolean> {
    const el = audio();
    return new Promise((resolve) => {
      const finish = (done: boolean) => {
        el.removeEventListener('ended', ended);
        el.removeEventListener('error', failed);
        signal.removeEventListener('abort', cancel);
        resolve(done);
      };
      const ended = () => finish(true);
      const failed = () => finish(false);
      const cancel = () => {
        el.pause();
        finish(false);
      };
      el.addEventListener('ended', ended);
      el.addEventListener('error', failed);
      signal.addEventListener('abort', cancel);
      el.src = url;
      el.volume = volume;
      el.defaultPlaybackRate = el.playbackRate = rate;
      el.play().catch(failed);
    });
  }

  return {
    channel: 'audio',
    async canSpeak({ clips, lang = deps.locale() }) {
      if (lang !== AUDIO_LOCALE || !clips?.length) return false;
      const available = await files();
      return clips.every((id) => available.has(id));
    },
    unlock() {
      const el = audio();
      el.src = SILENCE;
      el.play().catch(() => undefined);
    },
    async speak({ clips = [] }, prosody, signal) {
      // Todos cargados antes de empezar: si falta uno, la síntesis dice el mensaje entero.
      const loaded = await Promise.all(clips.map(load)).catch(() => null);
      if (!loaded) return false;
      for (const url of loaded) {
        if (signal.aborted || !(await playUrl(url, prosody, signal))) return false;
      }
      return true;
    },
  };
}
