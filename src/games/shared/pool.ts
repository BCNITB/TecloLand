export interface Pool<T> {
  /** `null` si ya hay tantos vivos como el límite. */
  take(): T | null;
  release(item: T): void;
  setLimit(limit: number): void;
  readonly live: ReadonlySet<T>;
}

/** Reutiliza objetos: en plena partida apenas se crea ni se destruye nada. */
export function createPool<T>(create: () => T, initialLimit: number): Pool<T> {
  const live = new Set<T>();
  const free: T[] = [];
  let limit = initialLimit;

  return {
    live,
    take() {
      if (live.size >= limit) return null;
      const item = free.pop() ?? create();
      live.add(item);
      return item;
    },
    release(item) {
      if (live.delete(item)) free.push(item);
    },
    setLimit(next) {
      limit = next;
    },
  };
}
