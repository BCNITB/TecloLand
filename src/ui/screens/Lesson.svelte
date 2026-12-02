<script lang="ts">
  import { findLesson, isUnlocked, lessonTitle, type SessionResult } from '../../core/lessons';
  import type { RewardGain } from '../../core/rewards/rewards';
  import { parseParam, routeHref } from '../../core/router/router';
  import { profiles } from '../../core/storage';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import LessonPlay from '../lessons/LessonPlay.svelte';
  import LessonResult from '../lessons/LessonResult.svelte';

  // App vuelve a montar la pantalla al cambiar de lección.
  const lesson = findLesson(parseParam(window.location.hash));
  const open = lesson !== undefined && isUnlocked(lesson, profiles.progress(), profiles.unlockedAll());

  let done = $state.raw<{ result: SessionResult; gain: RewardGain } | null>(null);
  let repeating = $state(false);

  function ondone(value: SessionResult) {
    done = { result: value, gain: profiles.record(value, 'lesson') };
  }

  function onrepeat() {
    repeating = true;
    done = null;
  }
</script>

<ScreenLayout
  route="lesson"
  title={lesson && lessonTitle(lesson)}
  intro={lesson && t(open ? lesson.introKey : 'lesson.lockedIntro')}
>
  {#if !lesson || !open}
    <Button href={routeHref('lessons')}>{t('lesson.back')}</Button>
  {:else if done}
    <LessonResult {...done} {onrepeat} />
  {:else}
    <LessonPlay {lesson} {ondone} focusOnMount={repeating} />
  {/if}
</ScreenLayout>
