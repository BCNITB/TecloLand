<script lang="ts">
  import type { KeyStep } from '../../core/input';
  import { t } from '../../i18n';
  import { fingerName, keyName, stepKeys } from './labels';

  /** `current`: índice de la pulsación que toca dentro de `steps`. */
  let { steps, current }: { steps: readonly KeyStep[]; current: number } = $props();
</script>

<ol aria-live="polite" data-testid="finger-hint">
  {#each steps as step, index (index)}
    <li aria-current={index === current ? 'step' : undefined}>
      {#each stepKeys(step) as key, position (key.code)}
        {#if position > 0}{` ${t('keyboard.plus')} `}{/if}
        <strong>{keyName(key)}</strong>: {fingerName(key)}
      {/each}
    </li>
  {/each}
</ol>

<style>
  ol {
    margin: 0;
    padding-inline-start: var(--space-5);
  }

  [aria-current] {
    font-weight: 700;
    text-decoration: underline;
  }
</style>
