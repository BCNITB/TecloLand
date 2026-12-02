<script lang="ts">
  import { onMount } from 'svelte';
  import { nextLesson, routeLessons, type SessionResult } from '../../core/lessons';
  import type { RewardGain } from '../../core/rewards/rewards';
  import type { GameId } from '../../games/loader';
  import type { Podium } from '../../games/race/model';
  import { routeHref } from '../../core/router/router';
  import { sound } from '../../core/sound';
  import { profiles } from '../../core/storage';
  import { clipMessage, voice } from '../../core/voice';
  import { t, tn } from '../../i18n';
  import Confetti from '../art/Confetti.svelte';
  import SpeechBubble from '../art/SpeechBubble.svelte';
  import CarPicker from '../games/CarPicker.svelte';
  import RacePodium from '../games/RacePodium.svelte';
  import Button from '../components/Button.svelte';
  import { guideId } from '../profile/labels';
  import RewardSummary from '../profile/RewardSummary.svelte';

  interface Props {
    result: SessionResult;
    gain: RewardGain;
    onrepeat: () => void;
    /** Al terminar un juego: adónde se vuelve. */
    game?: { id: GameId; href: string; label: string; place?: Podium };
  }
  let { result, gain, onrepeat, game }: Props = $props();

  const route = $derived(routeLessons());
  const next = $derived(game ? undefined : nextLesson(route, profiles.progress(), profiles.unlockedAll()));
  /** Se ha completado la ruta: gran celebración. */
  const finished = $derived(next === null && route.some(({ id }) => id === result.lessonId));
  let heading: HTMLElement;

  onMount(() => {
    // Al título y no a un botón: una tecla de más no salta la pantalla.
    heading.focus();
    if (!game) sound.play('done'); // en los juegos ya ha sonado
    // Un solo mensaje: si va por texto, el segundo no tapa al primero.
    const message = clipMessage(
      game ? `games.${game.id}-done` : finished ? 'feedback.all-done' : 'feedback.done',
      ...(game?.place ? ([`games.race-place-${game.place}`] as const) : []),
      `rewards.stars-${gain.stars}`,
      ...(gain.collectibles.length > 0 ? (['rewards.sticker'] as const) : []),
      ...(gain.creatures.length > 0 ? (['rewards.creatures'] as const) : []),
    );
    void voice.say({ ...message, repeatable: false }, 'urgent');
  });
</script>

<div class="party">
  <SpeechBubble id={guideId()} mood="party">
    <h2 tabindex="-1" bind:this={heading}>{t(game ? `game.${game.id}.result` : 'lesson.result')}</h2>
    {#if finished}<p><strong>{t('lesson.allDone')}</strong></p>{/if}
    {#if game?.place}<RacePodium place={game.place} />{/if}
    <RewardSummary {gain} />
  </SpeechBubble>
  <Confetti />
</div>
<dl>
  <div>
    <dt>{t('lesson.hits')}</dt>
    <dd data-testid="result-hits">{result.hits}</dd>
  </div>
  <div>
    <dt>{t('lesson.accuracy')}</dt>
    <dd data-testid="result-accuracy">{t('common.percent', { value: Math.round(result.accuracy * 100) })}</dd>
  </div>
  {#if result.cpm > 0}
    <div>
      <dt>{t('lesson.pace')}</dt>
      <dd>{tn('lesson.perMinute', result.cpm)}</dd>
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

{#if game?.id === 'race'}<CarPicker gained={gain.stars} />{/if}

<style>
  .party {
    position: relative;
    animation: arrive 0.4s ease-out;
  }

  @keyframes arrive {
    from {
      transform: translateY(2rem);
    }
  }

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
