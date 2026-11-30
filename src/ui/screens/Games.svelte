<script lang="ts" module>
  /** Lo último elegido: se conserva al volver de un juego. */
  let lastChoice = '';
</script>

<script lang="ts">
  import { allLessons, groupByStage, isUnlocked, LESSONS, lessonTitle } from '../../core/lessons';
  import { routeHref } from '../../core/router/router';
  import { profiles } from '../../core/storage';
  import { GAME_IDS } from '../../games/loader';
  import { t } from '../../i18n';
  import Picture from '../art/Picture.svelte';
  import { GAME_PICTURES } from '../art/pictures';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import Select from '../components/Select.svelte';
  import CarPicker from '../games/CarPicker.svelte';
  import ThemePicker from '../games/ThemePicker.svelte';

  const open = allLessons().filter((lesson) => isUnlocked(lesson, profiles.progress()));
  const route = open.filter(({ stage }) => stage !== 'custom');
  const groups = $derived(
    groupByStage(open).map(({ stage, lessons }) => ({
      label: t(`lessons.stage.${stage}`),
      options: lessons.map((lesson) => ({ value: lesson.id, label: lessonTitle(lesson) })),
    })),
  );

  // Para empezar, la lección más avanzada.
  let chosen = $state.raw(open.find(({ id }) => id === lastChoice) ?? route.at(-1) ?? open[0]);

  function choose(id: string) {
    lastChoice = id;
    chosen = open.find((lesson) => lesson.id === id);
  }
</script>

<ScreenLayout route="games">
  <Select label={t('games.lesson')} {groups} value={chosen?.id ?? ''} onchange={choose} />
  <div class="cards">
    {#each GAME_IDS as game (game)}
      {@const titleId = `game-${game}`}
      <Card title={t(`games.${game}`)}>
        <div class="about">
          <Picture drawing={GAME_PICTURES[game]} size="5rem" />
          <p id={titleId}>{t(`games.${game}.text`)}</p>
        </div>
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
  {#if route.length < LESSONS.length}<p>{t('games.more')}</p>{/if}
</ScreenLayout>

<style>
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(22rem, 100%), 1fr));
    gap: 0 var(--space-3);
    margin-top: var(--space-2);
  }

  .about {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  p {
    min-width: 0;
    margin: 0;
  }
</style>
