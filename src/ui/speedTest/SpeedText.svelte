<script lang="ts">
  import { chars } from '../../core/speedTest';
  import { t } from '../../i18n';

  interface Props {
    text: string;
    lang: string;
    /** Caracteres ya escritos: el siguiente se resalta. */
    position: number;
  }
  let { text, lang, position }: Props = $props();

  const all = $derived(chars(text));
  const before = $derived(all.slice(0, position).join(''));
  const current = $derived(all[position]);
  const after = $derived(all.slice(position + 1).join(''));
</script>

<!-- Un solo texto para el lector; el resaltado es solo visual (nada de anuncios por tecla). -->
<!-- prettier-ignore -->
<p class="text" {lang}>
  <span class="sr-only">{text}</span>
  <span aria-hidden="true"><span class="done">{before}</span>{#if current !== undefined}<mark class={{ space: current === ' ' }} title={current === ' ' ? t('speedTest.space') : undefined}>{current}</mark>{/if}<span class="rest">{after}</span></span>
</p>

<style>
  .text {
    margin: 0;
    font-size: var(--text-l);
    line-height: 1.8;
    overflow-wrap: anywhere;
  }

  /* Los espacios dobles se ven; el sangrado del código no (solo dentro de los trozos). */
  .done,
  mark,
  .rest {
    white-space: pre-wrap;
  }

  .done {
    text-decoration: underline dotted;
    text-underline-offset: 0.3em;
  }

  mark {
    padding-inline: 0.1em;
    border-radius: var(--radius-s);
    outline: 0.15rem solid var(--color-text);
    background: var(--color-selected);
    color: var(--color-text);
  }

  .space {
    display: inline-block;
    min-width: 0.6em;
  }
</style>
