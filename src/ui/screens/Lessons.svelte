<script lang="ts">
  import { findLesson, isUnlocked, LESSONS, nextLesson, type Lesson } from '../../core/lessons';
  import { routeHref } from '../../core/router/router';
  import { profiles } from '../../core/storage';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';

  // El progreso solo cambia dentro de una lección, con esta pantalla cerrada.
  const done = profiles.progress();
  const next = nextLesson(LESSONS, done);

  function missing(lesson: Lesson): string {
    const pending = lesson.unlock.requires.filter((id) => !done[id]?.completed);
    return pending.map((id) => t(findLesson(id)?.titleKey ?? 'lesson.title')).join(', ');
  }
</script>

<ScreenLayout route="lessons">
  <ol>
    {#each LESSONS as lesson (lesson.id)}
      {@const completed = done[lesson.id]?.completed === true}
      {@const titleId = `title-${lesson.id}`}
      <li class={{ next: lesson === next }}>
        <h2 id={titleId}>{t(lesson.titleKey)}</h2>
        {#if isUnlocked(lesson, done)}
          {#if completed}<p><span aria-hidden="true">✓</span> {t('lessons.completed')}</p>{/if}
          {#if lesson === next}<p>{t('lessons.next')}</p>{/if}
          <Button
            href={routeHref('lesson', lesson.id)}
            variant={completed ? 'secondary' : 'primary'}
            describedBy={titleId}
          >
            {t(completed ? 'lessons.again' : 'lessons.open')}
          </Button>
        {:else}
          <p>{t('lessons.locked')} {missing(lesson)}</p>
        {/if}
      </li>
    {/each}
  </ol>
</ScreenLayout>

<style>
  ol {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    padding: var(--space-3) var(--space-4);
    border: var(--border) solid var(--color-border);
    border-radius: var(--radius-l);
    background: var(--color-surface);
  }

  .next {
    border-color: var(--color-primary);
    border-inline-start-width: 0.5rem;
  }

  h2 {
    margin: 0;
  }
</style>
