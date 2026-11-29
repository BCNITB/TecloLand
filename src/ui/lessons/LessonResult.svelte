<script lang="ts">
  import { onMount } from 'svelte';
  import { LESSONS, nextLesson, progress, type SessionResult } from '../../core/lessons';
  import type { GameId } from '../../games/loader';
  import { routeHref } from '../../core/router/router';
  import { spokenMessage, voice } from '../../core/voice';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';

  interface Props {
    result: SessionResult;
    onrepeat: () => void;
    /** Al terminar un juego: adónde se vuelve. */
    game?: { id: GameId; href: string; label: string };
  }
  let { result, onrepeat, game }: Props = $props();

  const next = $derived(game ? undefined : nextLesson(LESSONS, progress.get()));
  let heading: HTMLElement;

  onMount(() => {
    // Al título y no a un botón: una tecla de más no salta la pantalla.
    heading.focus();
    void voice.say(spokenMessage(game ? `voice.games.${game.id}-done` : 'voice.feedback.done'), 'urgent');
  });
</script>

<h2 tabindex="-1" bind:this={heading}>{t(game ? `game.${game.id}.result` : 'lesson.result')}</h2>
<dl>
  <div>
    <dt>{t('lesson.hits')}</dt>
    <dd data-testid="result-hits">{result.hits}</dd>
  </div>
  <div>
    <dt>{t('lesson.accuracy')}</dt>
    <dd data-testid="result-accuracy">{Math.round(result.accuracy * 100)} %</dd>
  </div>
  {#if result.cpm > 0}
    <div>
      <dt>{t('lesson.pace')}</dt>
      <dd>{result.cpm} {t('lesson.perMinute')}</dd>
    </div>
  {/if}
</dl>
<div class="row">
  {#if next}<Button size="large" href={routeHref('lesson', next.id)}>{t('lesson.nextLesson')}</Button>{/if}
  <Button variant="secondary" onclick={onrepeat}>{t(game ? 'game.repeat' : 'lesson.repeat')}</Button>
  <Button variant="secondary" href={game?.href ?? routeHref('lessons')}>
    {game?.label ?? t('lesson.back')}
  </Button>
</div>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  dl > div {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    font-size: var(--text-l);
  }

  dd {
    margin: 0;
    font-weight: 700;
  }
</style>
