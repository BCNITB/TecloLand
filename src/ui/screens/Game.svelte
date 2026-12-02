<script lang="ts">
  import { findLesson, isUnlocked, lessonTitle, type SessionResult } from '../../core/lessons';
  import type { CreatureId } from '../../core/rewards/creatures';
  import type { RewardGain } from '../../core/rewards/rewards';
  import { parseParam, routeHref } from '../../core/router/router';
  import { profiles } from '../../core/storage';
  import { findGame } from '../../games/loader';
  import { podiumOf, type Podium } from '../../games/race/model';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import GameStage from '../games/GameStage.svelte';
  import LessonPlay from '../lessons/LessonPlay.svelte';
  import LessonResult from '../lessons/LessonResult.svelte';

  // `#/game/<juego>/<lección>`; App vuelve a montar la pantalla al cambiar.
  const [gameId = '', lessonId = ''] = parseParam(window.location.hash).split('/');
  const game = findGame(gameId);
  const lesson = findLesson(lessonId);
  const playable =
    game && lesson?.games.includes(game) && isUnlocked(lesson, profiles.progress(), profiles.unlockedAll())
      ? { game, lesson }
      : null;
  const back = $derived({ href: routeHref('games'), label: t('game.back') });

  // Jugar no da por terminada la lección: eso lo hace la lección.
  let done = $state.raw<{ result: SessionResult; gain: RewardGain } | null>(null);
  let repeating = $state(false);
  let failed = $state(false);
  let place = $state<Podium>(); // solo en Carrera

  let made: readonly CreatureId[] = []; // solo en Taller de criaturas

  /** Juegos cuyo mundo ya enseña la letra y la mascota. */
  const IN_WORLD: readonly string[] = ['balloons', 'race', 'catch', 'magicWords'];

  function ondone(value: SessionResult) {
    if (playable) done = { result: value, gain: profiles.record(value, playable.game, made) };
  }

  function onrepeat() {
    repeating = true;
    done = null;
    place = undefined;
    made = [];
  }
</script>

<ScreenLayout
  route="game"
  title={playable ? `${t(`games.${playable.game}`)} – ${lessonTitle(playable.lesson)}` : undefined}
  intro={playable ? t(`voice.games.${playable.game}-intro`) : undefined}
>
  {#if !playable}
    <Button href={back.href}>{back.label}</Button>
  {:else if done}
    <LessonResult {...done} {onrepeat} game={{ id: playable.game, place, ...back }} />
  {:else}
    <LessonPlay
      lesson={playable.lesson}
      introKey={`voice.games.${playable.game}-intro`}
      startKey={playable.game === 'race' ? 'voice.games.race-go' : undefined}
      zoneLabel={t('game.zone')}
      {back}
      {ondone}
      sayFinished={playable.game === 'magicWords'}
      focusOnMount={repeating}
      inWorld={IN_WORLD.includes(playable.game) && !failed}
    >
      {#snippet stage({ session, active, go, announce })}
        <GameStage
          game={playable.game}
          {session}
          {active}
          {go}
          onplace={(value) => (place = podiumOf(value))}
          onmade={(creatures) => (made = creatures)}
          onfail={() => (failed = true)}
          onescape={() => announce(`voice.games.${playable.game}-back`)}
        />
      {/snippet}
    </LessonPlay>
  {/if}
</ScreenLayout>
