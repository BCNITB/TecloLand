<script lang="ts">
  import { allLessons, lessonTitle, routeLessons } from '../../core/lessons';
  import { summarizeKeys, type Profile } from '../../core/storage';
  import { getLocale, t, tn } from '../../i18n';
  import Card from '../components/Card.svelte';

  let { profile }: { profile: Profile } = $props();

  const done = $derived(
    allLessons().flatMap((lesson) => {
      const best = profile.progress[getLocale()]?.[lesson.id];
      return best?.completed ? [{ lesson, best }] : [];
    }),
  );
  const route = $derived(done.filter(({ lesson }) => lesson.stage !== 'custom'));
  const keys = $derived(summarizeKeys(profile.keyStats));

  function list(names: readonly string[]): string {
    return names.map((key) => (key === ' ' ? t('keyboard.key.space') : key.toUpperCase())).join(', ');
  }
</script>

<Card title={t('profile.learned')}>
  <p>{t('profile.lessonsDone')} <strong>{route.length} / {routeLessons().length}</strong></p>
  {#if done.length === 0}<p>{t('profile.noLessons')}</p>{/if}
  <ul>
    {#each done as { lesson, best } (lesson.id)}
      <li>
        <strong>{lessonTitle(lesson)}</strong>
        <p>{t('profile.best')} {t('common.percent', { value: Math.round(best.bestAccuracy * 100) })}</p>
        {#if best.bestCpm > 0}<p>{t('lesson.pace')} {tn('lesson.perMinute', best.bestCpm)}</p>{/if}
        <p>{t('profile.attempts')} {best.attempts}</p>
      </li>
    {/each}
  </ul>
</Card>

<Card title={t('profile.keys')}>
  {#if keys.known.length > 0}<p>{t('profile.keysKnown')} <strong>{list(keys.known)}</strong></p>{/if}
  {#if keys.practice.length > 0}
    <p>{t('profile.keysPractice')} <strong>{list(keys.practice)}</strong></p>
  {/if}
  {#if keys.known.length + keys.practice.length === 0}<p>{t('profile.keysNone')}</p>{/if}
</Card>

<style>
  p {
    margin: 0;
  }

  ul {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
