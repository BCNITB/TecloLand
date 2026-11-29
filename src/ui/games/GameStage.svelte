<script lang="ts">
  import { onMount } from 'svelte';
  import type { Session } from '../../core/lessons';
  import { settings } from '../../core/settings';
  import { sound, type SoundName } from '../../core/sound';
  import { t } from '../../i18n';
  import { loadGame, type GameAdapter, type GameId } from '../../games/loader';
  import { readLook } from './look';

  interface Props {
    game: GameId;
    session: Session;
    /** Falso fuera de la zona de juego: el tiempo se para. */
    active: boolean;
    onescape: () => void;
  }
  let { game, session, active, onescape }: Props = $props();

  /** Cada cuántos aciertos se cuenta a quien no ve el juego. */
  const ANNOUNCE_EVERY = 5;

  const HIT_SOUNDS: Record<GameId, SoundName> = {
    balloons: 'pop',
    race: 'step',
    catch: 'catch',
    magicWords: 'spark',
  };

  let stage: HTMLElement;
  let adapter = $state.raw<GameAdapter | null>(null);
  let lookVersion = $state(0);
  let failed = $state(false);
  let hits = $state(0);
  let announcement = $state('');

  const count = $derived(
    `${t(`game.${game}.count`)} ${t('lesson.count', { done: hits, total: session.total })}`,
  );

  // Se vuelve a dibujar si cambian el tema o el movimiento; la sesión sigue donde estaba.
  $effect(() => {
    void lookVersion;
    const options = {
      session,
      look: readLook(document.documentElement),
      timed: !settings.get().noTimeLimits,
      onescape: () => onescape(),
    };
    let cancelled = false;
    let mounted: GameAdapter | null = null;
    loadGame(game)
      .then((create) => {
        if (cancelled) return;
        mounted = create(options);
        mounted.mount(stage);
        adapter = mounted;
      })
      .catch(() => {
        if (!cancelled) failed = true; // sin dibujo se juega igual con el texto y el teclado
      });
    return () => {
      cancelled = true;
      mounted?.destroy();
    };
  });

  $effect(() => adapter?.pause(!active));

  onMount(() => {
    hits = session.target?.index ?? 0;
    const unsubscribe = session.subscribe(({ type }) => {
      if (type === 'done') sound.play('done');
      if (type !== 'hit') return;
      sound.play(HIT_SOUNDS[game]);
      hits += 1;
      if (hits % ANNOUNCE_EVERY === 0) announcement = count;
    });
    const observer = new MutationObserver(() => {
      lookVersion += 1;
    });
    observer.observe(document.documentElement, {
      attributeFilter: ['data-theme', 'data-motion', 'data-font'],
    });
    return () => {
      unsubscribe();
      observer.disconnect();
    };
  });
</script>

<p class="count" aria-hidden="true" data-testid="game-count">{count}</p>
<p class="visually-hidden" role="status" data-testid="game-status">{announcement}</p>
{#if failed}<p>{t('game.noDrawing')}</p>{/if}
<!-- Dibujo: todo lo que muestra está también en el texto y en la voz. -->
<div class="stage" aria-hidden="true" data-testid="game-stage" bind:this={stage} hidden={failed}></div>

<style>
  .count {
    margin: 0;
    font-size: var(--text-l);
    font-weight: 700;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* Misma proporción que el mundo del juego: el teclado no salta al cargar. */
  .stage {
    width: min(100%, 40rem);
    margin-inline: auto;
    aspect-ratio: 5 / 2;
    overflow: hidden;
  }

  .stage[hidden] {
    display: none;
  }
</style>
