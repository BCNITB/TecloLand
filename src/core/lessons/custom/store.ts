import type { Lesson } from '../types';
import { decodeText, parseTextLesson, type TextLesson } from './txt';

export const CUSTOM_KEY = 'tecloland.lessons';
export const MAX_LESSONS = 50;
export const MAX_BYTES = 100 * 1024;

/** Se guarda el texto, no la lección: al leerlo se comprueba otra vez. */
interface StoredLesson {
  id: string;
  name: string;
  text: string;
}

export type ImportError = 'type' | 'size' | 'empty' | 'full' | 'read';
export type ImportResult = { lesson: Lesson; skipped: number } | { error: ImportError };
/** Lo que se usa de un `File`. */
export type TextFile = Pick<File, 'name' | 'size' | 'arrayBuffer'>;

export interface CustomLessons {
  all(): readonly Lesson[];
  find(id: string): Lesson | undefined;
  add(file: TextFile): Promise<ImportResult>;
  remove(id: string): void;
  /** Falso si el navegador no deja guardar: las lecciones duran solo esta visita. */
  isPersistent(): boolean;
}

function toLesson(id: string, { title, exercises }: TextLesson): Lesson {
  const words = exercises.some(({ kind }) => kind !== 'key');
  return {
    schemaVersion: 1,
    id,
    order: 0,
    stage: 'custom',
    title,
    titleKey: 'lessons.custom.title',
    introKey: 'voice.lessons.custom-intro',
    newKeys: [],
    exercises,
    unlock: { requires: [] },
    games: words ? ['balloons', 'race', 'catch', 'magicWords'] : ['balloons', 'race', 'catch'],
  };
}

function isStored(value: unknown): value is StoredLesson {
  const raw = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  const texts = [raw.id, raw.name, raw.text].every((item) => typeof item === 'string');
  return texts && String(raw.id).startsWith('custom-');
}

function parseStored(text: string | null): readonly StoredLesson[] {
  try {
    const value: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(value) ? value.filter(isStored) : [];
  } catch {
    return []; // dato dañado
  }
}

/** Con `null` (o si el almacenamiento falla) las lecciones viven en memoria. */
export function createCustomLessons(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  newId: () => string,
): CustomLessons {
  let persistent = storage !== null;
  let stored: readonly StoredLesson[] = [];
  let lessons: readonly Lesson[] = [];
  /** Último texto leído: solo se vuelve a interpretar si cambia. */
  let cached: string | null = null;

  function apply(next: readonly StoredLesson[]) {
    stored = next;
    lessons = next.flatMap(({ id, name, text }) => {
      const parsed = parseTextLesson(text, name);
      return parsed ? [toLesson(id, parsed)] : [];
    });
  }

  /** Otra pestaña puede haber cambiado lo guardado. */
  function refresh() {
    if (!storage || !persistent) return;
    try {
      const text = storage.getItem(CUSTOM_KEY);
      if (text === cached) return;
      cached = text;
      apply(parseStored(text));
    } catch {
      persistent = false;
    }
  }

  function save(next: readonly StoredLesson[]) {
    apply(next);
    if (!storage) return;
    try {
      const text = JSON.stringify(next);
      storage.setItem(CUSTOM_KEY, text);
      cached = text;
      persistent = true;
    } catch {
      persistent = false;
    }
  }

  return {
    all() {
      refresh();
      return lessons;
    },
    find(id) {
      refresh();
      return lessons.find((lesson) => lesson.id === id);
    },
    async add(file) {
      if (!/\.txt$/i.test(file.name)) return { error: 'type' };
      if (file.size > MAX_BYTES) return { error: 'size' };
      let text: string;
      try {
        text = decodeText(new Uint8Array(await file.arrayBuffer()));
      } catch {
        return { error: 'read' };
      }
      if (text.includes('\0')) return { error: 'read' }; // no es texto, o es UTF-16
      const parsed = parseTextLesson(text, file.name);
      if (!parsed) return { error: 'empty' };
      refresh();
      if (stored.length >= MAX_LESSONS) return { error: 'full' };
      const id = `custom-${newId()}`;
      save([...stored, { id, name: file.name, text }]);
      return { lesson: toLesson(id, parsed), skipped: parsed.skipped };
    },
    remove(id) {
      refresh();
      save(stored.filter((item) => item.id !== id));
    },
    isPersistent: () => persistent,
  };
}
