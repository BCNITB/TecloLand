import { createCustomLessons } from './store';

function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null; // almacenamiento bloqueado
  }
}

export const customLessons = createCustomLessons(
  browserStorage(),
  () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
);
