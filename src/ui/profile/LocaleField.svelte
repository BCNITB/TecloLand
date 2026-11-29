<script lang="ts">
  import { LOCALE_NAMES, LOCALES, t, type Locale } from '../../i18n';
  import OptionGroup from '../components/OptionGroup.svelte';

  let { value, onchange }: { value: Locale; onchange: (locale: Locale) => void } = $props();

  const options = LOCALES.map((locale) => ({ value: locale, label: LOCALE_NAMES[locale], lang: locale }));
</script>

<div>
  <OptionGroup legend={t('profile.locale')} {options} {value} {onchange} />
  <p>{t('profile.localeHelp')}</p>
</div>

<style>
  p {
    margin: var(--space-2) 0 0;
  }
</style>
