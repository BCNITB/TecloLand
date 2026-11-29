<script lang="ts">
  interface Props {
    label: string;
    groups: readonly { label: string; options: readonly { value: string; label: string }[] }[];
    value: string;
    onchange: (value: string) => void;
  }
  let { label, groups, value, onchange }: Props = $props();
  const id = $props.id();
</script>

<div>
  <label for={id}>{label}</label>
  <select {id} {value} onchange={(event) => onchange(event.currentTarget.value)}>
    {#each groups as group (group.label)}
      <optgroup label={group.label}>
        {#each group.options as option (option.value)}
          <option value={option.value}>{option.label}</option>
        {/each}
      </optgroup>
    {/each}
  </select>
</div>

<style>
  div {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
  }

  label {
    font-weight: 700;
  }

  select {
    width: 100%;
    max-width: 30rem;
    min-height: var(--target);
    padding: var(--space-1) var(--space-3);
    border: var(--border) solid var(--color-border);
    border-radius: var(--radius-m);
    background: var(--color-surface);
    color: var(--color-text);
    font: inherit;
    text-overflow: ellipsis;
  }
</style>
