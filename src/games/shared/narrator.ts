/** Un mensaje cada 4 s como mucho: un lector de pantalla no se atasca. */
export const GAP_MS = 4000;

/** El texto se pide al decirlo: así sale en el idioma del momento. */
type Text = () => string;

/** Agrupa los mensajes de estado: si llegan varios seguidos, solo se dice el último. */
export function createNarrator(say: (text: string) => void, now: () => number = () => performance.now()) {
  let last = -Infinity;
  let pending: Text | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (!pending) return;
    last = now();
    say(pending());
    pending = null;
  }

  return {
    /** `final`: no espera y sustituye a lo pendiente. */
    tell(text: Text, final = false) {
      pending = text;
      const left = last + GAP_MS - now();
      if (final || left <= 0) flush();
      else timer ??= setTimeout(flush, left);
    },
    destroy() {
      clearTimeout(timer);
      pending = null;
    },
  };
}
