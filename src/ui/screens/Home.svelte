<script lang="ts">
  import { routeHref } from '../../core/router/router';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
</script>

<ScreenLayout route="home">
  <Button href={routeHref('lessons')} size="large">{t('home.start')}</Button>
</ScreenLayout>
