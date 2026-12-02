<script lang="ts" module>
  /** Lo último elegido: se conserva al volver de un juego. */
  let lastChoice = '';
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import { allLessons, groupByStage, isUnlocked, lessonTitle, routeLessons } from '../../core/lessons';
  import { routeHref } from '../../core/router/router';
  import { nextCollectible } from '../../core/rewards/rewards';
  import { settings } from '../../core/settings';
  import { profiles } from '../../core/storage';
  import { GAME_IDS } from '../../games/loader';
  import { t, tn } from '../../i18n';
  import Picture from '../art/Picture.svelte';
  import { STAR } from '../art/pictures';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import Select from '../components/Select.svelte';
  import Toggle from '../components/Toggle.svelte';
  import CarPicker from '../games/CarPicker.svelte';
  import GamePreview from '../games/GamePreview.svelte';
  import GameSettings from '../games/GameSettings.svelte';
  import ThemePicker from '../games/ThemePicker.svelte';

  const rewards = profiles.get().active?.rewards;
  const next = rewards && nextCollectible(rewards);
  let current = $state.raw(settings.get());
  onMount(() => settings.subscribe((value) => (current = value)));

  // Las lecciones y el progreso son los del idioma activo.
  const view = $derived.by(() => {
    const lessons = allLessons();
    const done = profiles.progress();
    const open = lessons.filter((lesson) => isUnlocked(lesson, done, profiles.unlockedAll()));
    return { open, route: open.filter((lesson) => lesson.stage !== 'custom' && isUnlocked(lesson, done)) };
  });
  const { open, route } = $derived(view);
  const groups = $derived(
    groupByStage(open).map(({ stage, lessons }) => ({
      label: t(`lessons.stage.${stage}`),
      options: lessons.map((lesson) => ({ value: lesson.id, label: lessonTitle(lesson) })),
    })),
  );

  // Para empezar, la lección más avanzada del orden normal, aunque estén todas abiertas.
  let choice = $state(lastChoice);
  const chosen = $derived(open.find(({ id }) => id === choice) ?? route.at(-1) ?? open[0]);

  function choose(id: string) {
    lastChoice = id;
    choice = id;
  }
</script>

<ScreenLayout route="games">
  <Select label={t('games.lesson')} {groups} value={chosen?.id ?? ''} onchange={choose} />
  {#if rewards}
    <div class="prizes">
      <p>
        {t('profile.starsTotal')}
        <strong data-testid="games-stars">{rewards.stars}</strong>
        <Picture drawing={STAR} size="1.75rem" />
      </p>
      <p>
        {#if next}{t('profile.nextSticker')} <strong>{next.missing}</strong>{:else}{t(
            'profile.allStickers',
          )}{/if}
      </p>
      <Button href={routeHref('profile')} variant="secondary">{t('games.prizes')}</Button>
    </div>
  {/if}
  <div class="cards">
    {#each GAME_IDS as game (game)}
      {@const titleId = `game-${game}`}
      {@const record = rewards?.games[game]}
      <Card title={t(`games.${game}`)}>
        <GamePreview {game} {current} />
        <p id={titleId}>{t(`games.${game}.text`)}</p>
        {#if record}
          <p data-testid={`record-${game}`}>
            {tn('games.best', record.best)}
            {#each { length: record.best }, index (index)}<Picture drawing={STAR} size="1.5rem" />{/each}
            {tn('games.plays', record.plays)}
          </p>
        {:else if open.some((lesson) => lesson.games.includes(game))}
          <p>{t('games.new')}</p>
        {/if}
        {#if game === 'race'}<CarPicker />{/if}
        {#if game === 'catch'}<ThemePicker />{/if}
        {#if chosen?.games.includes(game)}
          <div>
            <Button href={routeHref('game', `${game}/${chosen.id}`)} describedBy={titleId}>
              {t('games.play')}
            </Button>
          </div>
        {:else if open.some((lesson) => lesson.games.includes(game))}
          <p>{t('games.otherLesson')}</p>
        {:else}
          <p>{t('games.locked')}</p>
        {/if}
      </Card>
    {/each}
  </div>
  <details>
    <summary>{t('games.settings')}</summary>
    <div class="settings">
      <GameSettings {current} />
      <Toggle
        label={t('settings.noTimeLimits')}
        checked={current.noTimeLimits}
        onchange={(noTimeLimits) => settings.set({ noTimeLimits })}
      />
      <Toggle
        label={t('settings.soundsOn')}
        checked={current.soundsOn}
        onchange={(soundsOn) => settings.set({ soundsOn })}
      />
      <Toggle
        label={t('settings.musicOn')}
        checked={current.musicOn}
        onchange={(musicOn) => settings.set({ musicOn })}
      />
      <div>
        <Button href={routeHref('settings')} variant="secondary">{t('games.allSettings')}</Button>
      </div>
    </div>
  </details>
  {#if route.length < routeLessons().length}<p>{t('games.more')}</p>{/if}
</ScreenLayout>

<style>
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(22rem, 100%), 1fr));
    gap: 0 var(--space-3);
    margin-top: var(--space-2);
  }

  .prizes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-4);
    margin-top: var(--space-3);
  }

  details {
    margin-block: var(--space-3);
  }

  summary {
    display: list-item;
    min-height: var(--target);
    padding-block: var(--space-2);
    font-weight: 700;
    cursor: pointer;
  }

  .settings {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
  }

  p {
    min-width: 0;
    margin: 0;
  }
</style>
