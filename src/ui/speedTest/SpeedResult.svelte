<script lang="ts">
  import { onMount } from 'svelte';
  import type { Segment, SpeedResult } from '../../core/speedTest';
  import type { SpeedBest } from '../../core/storage';
  import { voice } from '../../core/voice';
  import { t, tn } from '../../i18n';
  import Button from '../components/Button.svelte';
  import SpeedMarks from './SpeedMarks.svelte';
  import { spoken } from './spoken';

  interface Props {
    result: SpeedResult;
    best: SpeedBest | undefined;
    newBest: boolean;
    onrepeat: () => void;
    onother: () => void;
  }
  let { result, best, newBest, onrepeat, onother }: Props = $props();

  let heading: HTMLElement;
  const round = (value: number) => Math.round(value);
  const errors = $derived(result.comparison.segments.filter((segment) => segment.kind !== 'ok'));

  function describe(segment: Segment): string {
    if (segment.kind === 'substituted') {
      return t('speedTest.error.substituted', {
        expected: spoken(segment.expected),
        typed: spoken(segment.typed),
      });
    }
    if (segment.kind === 'extra') return t('speedTest.error.extra', { typed: spoken(segment.typed) });
    return segment.kind === 'missing'
      ? t('speedTest.error.missing', { expected: spoken(segment.expected) })
      : '';
  }

  onMount(() => {
    // Al título y no a un botón: una tecla de más no salta la pantalla.
    heading.focus();
    const summary = t('speedTest.summary', {
      wpm: round(result.netWpm),
      accuracy: round(result.accuracyPercent),
    });
    const start = result.timedOut ? `${t('speedTest.timeUp')} ` : '';
    const end = newBest ? ` ${t('speedTest.newBest')}` : '';
    void voice.say({ text: start + summary + end, repeatable: true }, 'urgent');
  });
</script>

<h2 tabindex="-1" bind:this={heading}>{t('speedTest.result')}</h2>
{#if result.timedOut}<p>{t('speedTest.timeUp')}</p>{/if}
{#if newBest}<p><strong>{t('speedTest.newBest')}</strong></p>{/if}

<dl>
  <div>
    <dt>{t('speedTest.speed')}</dt>
    <dd data-testid="speed-wpm">{tn('speedTest.wpm', round(result.wpm))}</dd>
  </div>
  <div>
    <dt>{t('speedTest.netSpeed')}</dt>
    <dd data-testid="speed-net">{tn('speedTest.wpm', round(result.netWpm))}</dd>
  </div>
  <div>
    <dt>{t('speedTest.accuracy')}</dt>
    <dd data-testid="speed-accuracy">{t('common.percent', { value: round(result.accuracyPercent) })}</dd>
  </div>
  <div>
    <dt>{t('speedTest.errors')}</dt>
    <dd data-testid="speed-errors">{result.errors}</dd>
  </div>
  <div>
    <dt>{t('speedTest.errorPercent')}</dt>
    <dd>{t('common.percent', { value: round(result.errorPercent) })}</dd>
  </div>
  <div>
    <dt>{t('speedTest.time')}</dt>
    <dd>{tn('speedTest.seconds', round(result.elapsedMs / 1000))}</dd>
  </div>
</dl>
{#if best}<p data-testid="speed-best">
    {t('speedTest.best', { value: tn('speedTest.wpm', round(best.netWpm)) })}
  </p>{/if}
<p>{t('speedTest.bestRule')}</p>

<div class="row">
  <Button size="large" onclick={onrepeat}>{t('speedTest.repeat')}</Button>
  <Button variant="secondary" onclick={onother}>{t('speedTest.another')}</Button>
</div>

<h3>{t('speedTest.typed')}</h3>
{#if result.typed === ''}
  <p>{t('speedTest.nothing')}</p>
{:else}
  <SpeedMarks segments={result.comparison.segments} lang={result.text.lang} />
{/if}

<h3>{t('speedTest.errors.title')}</h3>
{#if errors.length === 0}
  <p>{t('speedTest.errors.none')}</p>
{:else}
  <ul data-testid="speed-error-list">
    {#each errors as segment, index (index)}<li>{describe(segment)}</li>{/each}
  </ul>
{/if}

<h3>{t('speedTest.original')}</h3>
<p class="original" lang={result.text.lang}>{result.text.text}</p>

<style>
  dl {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
  }

  dl div {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  dt {
    font-weight: bold;
  }

  dd {
    margin: 0;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .original {
    font-size: var(--text-l);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
</style>
