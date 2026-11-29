<script lang="ts">
  import { t } from '../../i18n';

  interface Props {
    label: string;
    value: number;
    range: { min: number; max: number; step: number };
    onchange: (value: number) => void;
  }
  let { label, value, range, onchange }: Props = $props();
  const id = $props.id();
  const text = $derived(t('common.percent', { value: Math.round(value * 100) }));
</script>

<div>
  <label for={id}>{label}</label>
  <span aria-hidden="true">{text}</span>
  <input
    {id}
    type="range"
    min={range.min}
    max={range.max}
    step={range.step}
    {value}
    aria-valuetext={text}
    oninput={(event) => onchange(event.currentTarget.valueAsNumber)}
  />
</div>

<style>
  div {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--space-1) var(--space-3);
    max-width: 30rem;
    font-weight: 700;
  }

  input {
    grid-column: 1 / -1;
    width: 100%;
    min-height: var(--target);
    margin: 0;
    accent-color: var(--color-primary);
  }
</style>
