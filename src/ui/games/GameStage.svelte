<script lang="ts">
  import { onMount } from 'svelte';
  import type { Session } from '../../core/lessons';
  import type { CreatureId } from '../../core/rewards/creatures';
  import { settings } from '../../core/settings';
  import { sound, type SoundName } from '../../core/sound';
  import { t } from '../../i18n';
  import { loadGame, type GameAdapter, type GameStats, type StageId } from '../../games/loader';
  import { helperStage } from '../../games/catch/model';
  import { madeBy, planSpells } from '../../games/magicWords/model';
  import { createRace, RACERS } from '../../games/race/model';
  import { createNarrator } from '../../games/shared/narrator';
  import { readLook, watchLook } from './look';

  interface Props {
    game: StageId;
    session: Session;
    /** Falso fuera de la zona de juego: el tiempo se para. */
    active: boolean;
    /** Ya se ha explicado el juego: puede empezar la cuenta atrás. */
    go?: boolean;
    onescape?: () => void;
    /** En Carrera, el puesto tras cada tecla. */
    onplace?: (place: number) => void;
    /** En Taller de criaturas, las que ya han cobrado vida. */
    onmade?: (creatures: readonly CreatureId[]) => void;
    /** El dibujo no ha cargado. */
    onfail?: () => void;
    /** Cada segundo, cómo va el dibujo. */
    onstats?: (stats: GameStats) => void;
  }
  let { game, session, active, go = false, onescape, onplace, onmade, onfail, onstats }: Props = $props();

  /** Cada cuántos aciertos se cuenta a quien no ve el juego. */
  const ANNOUNCE_EVERY = 5;

  /** En los juegos con rachas, cada cuántos aciertos seguidos suena un premio. */
  const STREAKS: Partial<Record<StageId, number>> = { balloons: 5, race: 5, catch: 5 };

  const HIT_SOUNDS: Record<StageId, SoundName> = {
    balloons: 'pop',
    race: 'step',
    catch: 'catch',
    magicWords: 'spark',
    demo: 'spark',
  };

  let stage: HTMLElement;
  let adapter = $state.raw<GameAdapter | null>(null);
  let lookVersion = $state(0);
  let failed = $state(false);
  let hits = $state(0);
  let announcement = $state('');

  // Fuera del dibujo: con él roto, la carrera y su puesto siguen.
  // svelte-ignore state_referenced_locally
  const race = game === 'race' ? createRace(session.total, settings.get().ageLevel) : undefined;
  // Lo mismo con las criaturas. Al montar, la sesión está al principio.
  // svelte-ignore state_referenced_locally
  const spells =
    game === 'magicWords' ? planSpells(session.upcoming(session.total), session.lang) : undefined;
  let made = $state.raw<readonly CreatureId[]>([]);
  let place = $state(0);
  /** Desde cuándo se espera la tecla, sin contar las pausas. */
  let since = 0;

  const count = $derived(
    `${t(`game.${game}.count`)} ${t('lesson.count', { done: hits, total: session.total })}`,
  );

  const standing = $derived.by(() => {
    if (spells) return t('game.magicWords.made', { made: made.length, total: spells.length });
    return place > 0 ? t('game.race.place', { place, total: RACERS }) : '';
  });

  // Los argumentos de un snippet cambian todos a la vez: sin esto, cada pausa rehacía el juego.
  const playing = $derived(session);

  // Se vuelve a dibujar si cambian el tema o el movimiento; la sesión sigue donde estaba.
  $effect(() => {
    void lookVersion;
    const options = {
      session: playing,
      look: readLook(document.documentElement),
      timed: !settings.get().noTimeLimits,
      age: settings.get().ageLevel,
      onescape: () => onescape?.(),
      race,
      spells,
      onspeed: (speed: number) => sound.engine(speed),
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
        if (cancelled) return;
        failed = true; // sin dibujo se juega igual con el texto y el teclado
        onfail?.();
      });
    return () => {
      cancelled = true;
      mounted?.destroy();
    };
  });

  $effect(() => adapter?.pause(!active));

  $effect(() => {
    if (go) adapter?.start();
  });

  $effect(() => {
    if (active) since = performance.now();
    return () => sound.engine(0);
  });

  $effect(() => {
    sound.music(active);
    return () => sound.music(false);
  });

  $effect(() => {
    if (!adapter || !onstats) return;
    const { stats } = adapter;
    const timer = setInterval(() => onstats(stats()), 1000);
    return () => clearInterval(timer);
  });

  onMount(() => {
    hits = session.target?.index ?? 0;
    let streak = 0;
    let untold = false; // ha crecido y aún no se ha dicho
    let born: CreatureId[] = []; // han cobrado vida y aún no se ha dicho
    const narrator = createNarrator((text) => (announcement = text));
    const unsubscribe = session.subscribe(({ type }) => {
      if (type === 'done') sound.play('done');
      if (type === 'miss') {
        sound.play('soft');
        streak = 0;
        race?.miss();
      }
      if (type !== 'hit') return;
      sound.play(HIT_SOUNDS[game]);
      if (race) {
        race.hit(settings.get().noTimeLimits ? 0 : performance.now() - since);
        since = performance.now();
        place = race.place;
        onplace?.(place);
      }
      hits += 1;
      streak += 1;
      // En Lluvia mágica, el ayudante crece.
      const grown =
        game === 'catch' && helperStage(hits, session.total) > helperStage(hits - 1, session.total);
      if (grown || streak % (STREAKS[game] ?? Infinity) === 0) sound.play('spark');
      untold ||= grown;
      const alive = spells ? madeBy(spells, hits) : [];
      const newborn = alive.length > made.length;
      if (newborn) {
        born.push(...alive.slice(made.length));
        made = alive;
        onmade?.(made);
        if (hits < session.total) sound.play('done'); // al final ya suena
      }
      if (!grown && !newborn && hits % ANNOUNCE_EVERY !== 0) return;
      narrator.tell(() => {
        const names = born.map((id) => t(`creature.${id}`)).join(', ');
        const news = names
          ? `${t('game.magicWords.born', { names })} `
          : untold
            ? `${t('game.catch.grown')} `
            : '';
        untold = false;
        born = [];
        return news + (standing ? `${count}. ${standing}` : count);
      });
    });
    const unwatch = watchLook(() => (lookVersion += 1));
    return () => {
      unsubscribe();
      narrator.destroy();
      unwatch();
    };
  });
</script>

<p class="count" aria-hidden="true" data-testid="game-count">{count}</p>
{#if standing}<p class="standing" aria-hidden="true" data-testid="game-place">{standing}</p>{/if}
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

  .standing {
    margin: 0;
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
