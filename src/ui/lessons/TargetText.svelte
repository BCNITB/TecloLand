<script lang="ts">
  import type { SessionTarget } from '../../core/lessons';
  import { keyMessage } from '../../core/voice';
  import { t } from '../../i18n';

  interface Props {
    target: SessionTarget;
    /** Idioma de las palabras. */
    lang?: string;
  }
  let { target, lang }: Props = $props();

  const name = $derived(keyMessage(target.key)?.text ?? target.key);
  const symbol = $derived(target.key.trim().length === 1 ? target.key : name);
  const chars = $derived([...target.item]);
  const before = $derived(chars.slice(0, target.position).join(''));
  const after = $derived(chars.slice(target.position + 1).join(''));
</script>

{#if target.kind !== 'key'}
  <p class="item" {lang} data-testid="lesson-item">{before}<mark>{target.key}</mark>{after}</p>
{/if}
<p>
  {t('lesson.target')} <strong data-testid="lesson-target">{symbol}</strong>
  {#if symbol !== name}<span>({name})</span>{/if}
</p>

<style>
  p {
    margin: 0;
    font-size: var(--text-l);
  }

  strong,
  .item {
    font-size: 2em;
  }

  .item {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  mark {
    background: var(--color-selected);
    color: inherit;
    font-weight: 700;
    text-decoration: underline;
  }
</style>
