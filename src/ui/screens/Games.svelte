<script lang="ts">
  import { isUnlocked, LESSONS } from '../../core/lessons';
  import { routeHref } from '../../core/router/router';
  import { profiles } from '../../core/storage';
  import { GAME_IDS } from '../../games/loader';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';

  const open = LESSONS.filter((lesson) => isUnlocked(lesson, profiles.progress()));
  const pending = open.length < LESSONS.length;
</script>

<ScreenLayout route="games">
  {#each GAME_IDS as game (game)}
    {@const lessons = open.filter((lesson) => lesson.games.includes(game))}
    <Card title={t(`games.${game}`)}>
      <p>{t(`games.${game}.text`)}</p>
      {#if lessons.length === 0}<p>{t('games.locked')}</p>{/if}
      <ul>
        {#each lessons as lesson (lesson.id)}
          {@const titleId = `${game}-${lesson.id}`}
          <li>
            <span id={titleId}>{t(lesson.titleKey)}</span>
            <Button href={routeHref('game', `${game}/${lesson.id}`)} describedBy={titleId}>
              {t('games.play')}
            </Button>
          </li>
        {/each}
      </ul>
    </Card>
  {/each}
  {#if pending}<p>{t('games.more')}</p>{/if}
</ScreenLayout>

<style>
  ul {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
  }
</style>
