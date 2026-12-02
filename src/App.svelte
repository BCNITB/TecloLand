<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { parseParam, parseRoute, subscribeRoute, type Route } from './core/router/router';
  import { profiles } from './core/storage';
  import { attachVoiceControls, noticeMissingVoice, voice } from './core/voice';
  import { subscribeLocale, t } from './i18n';
  import NavBar from './ui/components/NavBar.svelte';
  import VoiceCaption from './ui/components/VoiceCaption.svelte';
  import VoiceHelp from './ui/components/VoiceHelp.svelte';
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

  onMount(() => {
    const check = () => void noticeMissingVoice(profiles.get().active?.id ?? null);
    check();
    const stops = [profiles.subscribe(check), subscribeLocale(check)];
    return () => stops.forEach((stop) => stop());
  });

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
  {#key `${route}/${param}`}
    <div class={['screen', { game: route === 'game' }]}><Screen /></div>
  {/key}
</main>
<VoiceCaption />
<VoiceHelp {route} />

<style>
  /* Entrada suave; sin cambiar la opacidad, el texto se lee desde el primer momento. */
  .screen {
    animation: enter 0.25s ease-out;
  }

  /* Se abre como un telón redondo: recorta, no cambia el tamaño que mide el dibujo. */
  .screen.game {
    animation: iris 0.5s ease-out;
  }

  @keyframes iris {
    from {
      clip-path: circle(15% at 50% 30vh);
    }

    to {
      clip-path: circle(150% at 50% 30vh);
    }
  }

  @keyframes enter {
    from {
      transform: translateY(0.75rem);
    }
  }
</style>
