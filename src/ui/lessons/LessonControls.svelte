<script lang="ts">
  import { voice } from '../../core/voice';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';

  interface Props {
    started: boolean;
    back: { href: string; label: string };
    onbegin: () => void;
    /** Solo en los juegos. */
    onpause?: () => void;
  }
  let { started, back, onbegin, onpause }: Props = $props();

  let controls: HTMLElement;

  /** Lleva el foco a «Empezar» o «Seguir». */
  export function focus() {
    controls.querySelector('button')?.focus();
  }
</script>

<div class="row" bind:this={controls}>
  <Button size="large" onclick={onbegin}>{t(started ? 'lesson.resume' : 'lesson.start')}</Button>
  {#if started}
    <Button variant="secondary" onclick={() => void voice.repeat()}>{t('voiceTest.repeat')}</Button>
    {#if onpause}
      <Button variant="secondary" onclick={onpause}>{t('game.pause')}</Button>
    {/if}
  {/if}
  <Button variant="secondary" href={back.href}>{back.label}</Button>
</div>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
</style>
