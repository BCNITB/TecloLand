<script lang="ts">
  import type { Segment } from '../../core/speedTest';
  import { t } from '../../i18n';
  import { spoken } from './spoken';

  interface Props {
    segments: readonly Segment[];
    lang: string;
  }
  let { segments, lang }: Props = $props();

  /** El espacio equivocado se ve: «␣». */
  const visible = (char: string) => (char === ' ' ? '␣' : char);

  /** Lo que lee el lector en lugar de la marca. */
  function hidden(segment: Segment): string {
    if (segment.kind === 'substituted') {
      return `${spoken(segment.typed)} ${t('speedTest.mark.substituted', { expected: spoken(segment.expected) })}`;
    }
    if (segment.kind === 'extra') return `${spoken(segment.typed)} ${t('speedTest.mark.extra')}`;
    return segment.kind === 'missing'
      ? t('speedTest.mark.missing', { expected: spoken(segment.expected) })
      : '';
  }
</script>

<!-- Marcas que no dependen del color: subrayado ondulado, tachado y hueco enmarcado, con su texto oculto. -->
<!-- prettier-ignore -->
<p class="typed" {lang} data-testid="speed-typed">{#each segments as segment, index (index)}{#if segment.kind === 'ok'}{segment.typed}{:else if segment.kind === 'substituted'}<span class="substituted"><span aria-hidden="true">{visible(segment.typed)}</span><span class="sr-only">{hidden(segment)}</span></span>{:else if segment.kind === 'extra'}<del class="extra"><span aria-hidden="true">{visible(segment.typed)}</span><span class="sr-only">{hidden(segment)}</span></del>{:else}<span class="missing"><span aria-hidden="true">·</span><span class="sr-only">{hidden(segment)}</span></span>{/if}{/each}</p>

<style>
  .typed {
    font-size: var(--text-l);
    line-height: 2;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .substituted {
    text-decoration: underline wavy var(--color-accent);
    text-decoration-thickness: 0.12em;
    text-underline-offset: 0.25em;
  }

  .extra {
    text-decoration: line-through;
    text-decoration-thickness: 0.15em;
  }

  .missing {
    display: inline-block;
    min-width: 0.8em;
    margin-inline: 0.05em;
    border: 0.12rem solid var(--color-text);
    border-radius: var(--radius-s);
    text-align: center;
  }
</style>
