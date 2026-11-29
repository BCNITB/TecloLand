<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { parseRoute, subscribeRoute, type Route } from './core/router/router';
  import { t } from './i18n';
  import NavBar from './ui/components/NavBar.svelte';
  import { SCREENS } from './ui/screens';

  let route = $state<Route>(parseRoute(window.location.hash));
  const Screen = $derived(SCREENS[route]);

  function focusHeading() {
    document.querySelector<HTMLElement>('main h1')?.focus();
  }

  // El enlace de salto no toca el hash: lo usa el enrutador.
  function skip(event: MouseEvent) {
    event.preventDefault();
    focusHeading();
  }

  $effect(() => {
    document.title = `${t(`${route}.title`)} – ${t('app.name')}`;
  });

  onMount(() =>
    subscribeRoute(async (next) => {
      route = next;
      await tick();
      focusHeading(); // el lector de pantalla anuncia la pantalla nueva
    }),
  );
</script>

<a class="skip-link" href="#main" onclick={skip}>{t('app.skip')}</a>
<header>
  <NavBar current={route} />
</header>
<main id="main">
  <Screen />
</main>
