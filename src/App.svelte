<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { parseParam, parseRoute, subscribeRoute, type Route } from './core/router/router';
  import { attachVoiceControls, voice } from './core/voice';
  import { t } from './i18n';
  import NavBar from './ui/components/NavBar.svelte';
  import VoiceCaption from './ui/components/VoiceCaption.svelte';
  import { SCREENS } from './ui/screens';

  let route = $state<Route>(parseRoute(window.location.hash));
  let param = $state(parseParam(window.location.hash));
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

  onMount(() => attachVoiceControls(voice));

  onMount(() =>
    subscribeRoute(async (next) => {
      voice.stop();
      route = next;
      param = parseParam(window.location.hash);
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
  {#key param}<Screen />{/key}
</main>
<VoiceCaption />
