<script lang="ts">
  import { routeLessons } from '../../core/lessons';
  import { routeHref } from '../../core/router/router';
  import type { GameStats } from '../../games/loader';
  import { t } from '../../i18n';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import GameStage from '../games/GameStage.svelte';
  import LessonPlay from '../lessons/LessonPlay.svelte';

  // Las piezas comunes de los juegos, con las teclas de la primera lección. No guarda nada.
  const lesson = routeLessons()[0];
  let round = $state(0);
  let stats = $state.raw<GameStats | null>(null);
</script>

<ScreenLayout route="gameDemo">
  {#if lesson}
    {#key round}
      <LessonPlay
        {lesson}
        zoneLabel={t('game.zone')}
        back={{ href: routeHref('settings'), label: t('voiceTest.back') }}
        ondone={() => (round += 1)}
        focusOnMount={round > 0}
      >
        {#snippet stage({ session, active })}
          <GameStage game="demo" {session} {active} onstats={(value) => (stats = value)} />
        {/snippet}
      </LessonPlay>
    {/key}
  {/if}
  {#if stats}
    <p data-testid="demo-stats">
      {t('gameDemo.stats', { fps: stats.fps, quality: t(`gameDemo.quality.${stats.quality}`) })}
    </p>
  {/if}
</ScreenLayout>
