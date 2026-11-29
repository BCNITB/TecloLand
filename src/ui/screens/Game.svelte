<script lang="ts">
  import { findLesson, isUnlocked, lessonTitle, type SessionResult } from '../../core/lessons';
  import type { RewardGain } from '../../core/rewards/rewards';
  import { parseParam, routeHref } from '../../core/router/router';
  import { profiles } from '../../core/storage';
  import { findGame } from '../../games/loader';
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
    game && lesson?.games.includes(game) && isUnlocked(lesson, profiles.progress()) ? { game, lesson } : null;
  const back = $derived({ href: routeHref('games'), label: t('game.back') });

  // Jugar no da por terminada la lección: eso lo hace la lección.
  let done = $state.raw<{ result: SessionResult; gain: RewardGain } | null>(null);
  let repeating = $state(false);

  function ondone(value: SessionResult) {
    done = { result: value, gain: profiles.record(value, 'game') };
  }

  function onrepeat() {
    repeating = true;
    done = null;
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
    <LessonResult {...done} {onrepeat} game={{ id: playable.game, ...back }} />
  {:else}
    <LessonPlay
      lesson={playable.lesson}
      introKey={`voice.games.${playable.game}-intro`}
      zoneLabel={t('game.zone')}
      {back}
      {ondone}
      focusOnMount={repeating}
    >
      {#snippet stage({ session, active, announce })}
        <GameStage
          game={playable.game}
          {session}
          {active}
          onescape={() => announce(`voice.games.${playable.game}-back`)}
        />
      {/snippet}
    </LessonPlay>
  {/if}
</ScreenLayout>
