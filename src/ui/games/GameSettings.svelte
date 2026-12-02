<script lang="ts">
  import { SETTING_OPTIONS, settings, type Settings } from '../../core/settings';
  import { t } from '../../i18n';
  import OptionGroup from '../components/OptionGroup.svelte';
  import Toggle from '../components/Toggle.svelte';

  /** Los ajustes de todos los juegos, iguales en Juegos y en Ajustes. */
  let { current }: { current: Settings } = $props();

  const objectScales = $derived(
    SETTING_OPTIONS.objectScale.map((value) => ({ value, label: t(`settings.objectScale.${value}`) })),
  );
  const ages = $derived(
    SETTING_OPTIONS.ageLevel.map((value) => ({ value, label: t(`settings.ageLevel.${value}`) })),
  );
</script>

<OptionGroup
  legend={t('settings.objectScale')}
  options={objectScales}
  value={current.objectScale}
  onchange={(objectScale) => settings.set({ objectScale })}
/>
<OptionGroup
  legend={t('settings.ageLevel')}
  options={ages}
  value={current.ageLevel}
  onchange={(ageLevel) => settings.set({ ageLevel })}
/>
<Toggle
  label={t('settings.targetRing')}
  checked={current.targetRing}
  onchange={(targetRing) => settings.set({ targetRing })}
/>
<Toggle
  label={t('settings.gameKeyboardHelp')}
  checked={current.gameKeyboardHelp}
  onchange={(gameKeyboardHelp) => settings.set({ gameKeyboardHelp })}
/>
