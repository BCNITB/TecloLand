<script lang="ts">
  import { onMount } from 'svelte';
  import { SETTING_OPTIONS, settings } from '../../core/settings';
  import { HELPER, helperSvg } from '../../games/catch/art';
  import { t } from '../../i18n';
  import OptionGroup from '../components/OptionGroup.svelte';
  import { paletteFor } from './palette';

  const { edge } = paletteFor(document.documentElement.dataset.theme);
  let chosen = $state(settings.get().catchTheme);

  onMount(() => settings.subscribe((next) => (chosen = next.catchTheme)));

  const options = $derived(
    SETTING_OPTIONS.catchTheme.map((value) => ({ value, label: t(`catch.theme.${value}`) })),
  );
</script>

<div class="themes">
  <OptionGroup
    legend={t('catch.theme.title')}
    {options}
    value={chosen}
    onchange={(catchTheme) => settings.set({ catchTheme })}
  >
    {#snippet icon(theme)}
      <img
        src="data:image/svg+xml,{encodeURIComponent(helperSvg(theme, 0, edge))}"
        alt=""
        width={HELPER.width / 4}
        height={HELPER.height / 4}
      />
    {/snippet}
  </OptionGroup>
</div>

<style>
  .themes {
    min-width: 0;
    margin-block: var(--space-3);
  }
</style>
