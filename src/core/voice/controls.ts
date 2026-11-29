import type { VoiceService } from './service';

/** Desbloquea la voz con el primer gesto, repite con F2 y calla al ocultar la página. */
export function attachVoiceControls(voice: VoiceService, target: Window = window): () => void {
  const onClick = () => voice.unlock();
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') voice.unlock(); // Escape no cuenta como gesto
    if (event.key !== 'F2' || event.repeat) return;
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    void voice.repeat();
  };
  const onVisibility = () => {
    if (target.document.hidden) voice.stop();
  };
  // En captura: la voz ya está lista cuando el botón pulsado pide hablar.
  target.addEventListener('click', onClick, true);
  target.addEventListener('keydown', onKeydown, true);
  target.document.addEventListener('visibilitychange', onVisibility);
  return () => {
    target.removeEventListener('click', onClick, true);
    target.removeEventListener('keydown', onKeydown, true);
    target.document.removeEventListener('visibilitychange', onVisibility);
  };
}
