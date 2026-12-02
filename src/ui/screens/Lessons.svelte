<script lang="ts">
  import {
    findLesson,
    groupByStage,
    isUnlocked,
    lessonTitle,
    nextLesson,
    routeLessons,
    type Lesson,
  } from '../../core/lessons';
  import { routeHref } from '../../core/router/router';
  import { profiles } from '../../core/storage';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import CustomLessons from '../lessons/CustomLessons.svelte';

  // Con esta pantalla abierta, el progreso solo cambia al cambiar de idioma.
  const unlockedAll = profiles.unlockedAll();
  const view = $derived.by(() => {
    const route = routeLessons();
    const done = profiles.progress();
    return { done, next: nextLesson(route, done, unlockedAll), groups: groupByStage(route) };
  });
  const { done, next, groups } = $derived(view);

  function isDone({ id }: Lesson): boolean {
    return done[id]?.completed === true;
  }

  function missing(lesson: Lesson): string {
    const pending = lesson.unlock.requires.filter((id) => !done[id]?.completed);
    return pending.map((id) => lessonTitle(findLesson(id) ?? { titleKey: 'lesson.title' })).join(', ');
  }
</script>

<ScreenLayout route="lessons">
  {#each groups as { stage, lessons } (stage)}
    <!-- Abierta solo la etapa que toca: la lista se recorre deprisa con el teclado. -->
    <details open={next ? next.stage === stage : stage === groups[0]?.stage}>
      <summary>
        <h2>{t(`lessons.stage.${stage}`)}</h2>
        <span>
          {t('lessons.done')}
          {t('lesson.count', { done: lessons.filter(isDone).length, total: lessons.length })}
        </span>
      </summary>
      <ol>
        {#each lessons as lesson (lesson.id)}
          {@const completed = isDone(lesson)}
          {@const titleId = `title-${lesson.id}`}
          <li class={{ next: lesson === next }}>
            <h3 id={titleId}>{lessonTitle(lesson)}</h3>
            {#if isUnlocked(lesson, done, unlockedAll)}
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
    </details>
  {/each}
  <Card title={t('lessons.speed.title')}>
    <p>{t('lessons.speed.text')}</p>
    <Button href={routeHref('speedTest')} variant="secondary">{t('lessons.speed.open')}</Button>
  </Card>
  <CustomLessons />
</ScreenLayout>

<style>
  details {
    margin-block: var(--space-3);
  }

  summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1) var(--space-3);
    min-height: var(--target);
    padding: var(--space-2) var(--space-3);
    border: var(--border) solid var(--color-border);
    border-radius: var(--radius-l);
    background: var(--color-selected);
    cursor: pointer;
  }

  /* La flecha propia sustituye al marcador, que se pierde con flex. */
  summary::before {
    content: '▸' / '';
  }

  details[open] > summary::before {
    content: '▾' / '';
  }

  ol {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
    margin: var(--space-3) 0 0;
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

  h2,
  h3 {
    margin: 0;
  }

  h2 {
    font-size: var(--text-l);
  }
</style>
