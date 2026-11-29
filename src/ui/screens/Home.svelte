<script lang="ts">
  import { routeHref } from '../../core/router/router';
  import { t } from '../../i18n';
  import ScreenLayout from '../components/ScreenLayout.svelte';
</script>

<ScreenLayout route="home">
  <a class="start" href={routeHref('lessons')}>{t('home.start')}</a>
</ScreenLayout>

<style>
  .start {
    display: inline-flex;
    align-items: center;
    min-height: 3.5rem;
    padding: 0 2rem;
    border-radius: 1rem;
    background: var(--color-primary);
    color: var(--color-on-primary);
    font-size: 1.25rem;
    font-weight: 700;
  }
</style>
