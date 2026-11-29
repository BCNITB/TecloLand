<script lang="ts">
  import { t } from '../../i18n';

  interface Props {
    label: string;
    checked: boolean;
    onchange: (checked: boolean) => void;
  }
  let { label, checked, onchange }: Props = $props();
</script>

<label>
  <input
    type="checkbox"
    role="switch"
    {checked}
    onchange={(event) => onchange(event.currentTarget.checked)}
  />
  <span>{label}</span>
  <strong aria-hidden="true">{t(checked ? 'common.yes' : 'common.no')}</strong>
</label>

<style>
  label {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: var(--target);
    cursor: pointer;
  }

  input {
    flex: none;
    width: 1.5rem;
    height: 1.5rem;
    margin: 0;
    accent-color: var(--color-primary);
  }

  strong {
    flex: none;
  }
</style>
