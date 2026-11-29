<script lang="ts">
  import { findLesson, isUnlocked, progress, type SessionResult } from '../../core/lessons';
  import { parseParam, routeHref } from '../../core/router/router';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import LessonPlay from '../lessons/LessonPlay.svelte';
  import LessonResult from '../lessons/LessonResult.svelte';

  // App vuelve a montar la pantalla al cambiar de lección.
  const lesson = findLesson(parseParam(window.location.hash));
  const open = lesson !== undefined && isUnlocked(lesson, progress.get());

  let result = $state.raw<SessionResult | null>(null);
  let repeating = $state(false);

  function ondone(value: SessionResult) {
    progress.record(value);
    result = value;
  }

  function onrepeat() {
    repeating = true;
    result = null;
  }
</script>

<ScreenLayout
  route="lesson"
  title={lesson && t(lesson.titleKey)}
  intro={lesson && t(open ? lesson.introKey : 'lesson.lockedIntro')}
>
  {#if !lesson || !open}
    <Button href={routeHref('lessons')}>{t('lesson.back')}</Button>
  {:else if result}
    <LessonResult {result} {onrepeat} />
  {:else}
    <LessonPlay {lesson} {ondone} focusOnMount={repeating} />
  {/if}
</ScreenLayout>
