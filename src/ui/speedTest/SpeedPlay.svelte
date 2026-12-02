<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { ES_LAYOUT, matchesLayout, type KeyPress } from '../../core/input';
  import { routeHref } from '../../core/router/router';
  import { chars, createSpeedSession, type SpeedResult, type SpeedText as Text } from '../../core/speedTest';
  import { voice } from '../../core/voice';
  import { t, tn } from '../../i18n';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import KeyZone from '../keyboard/KeyZone.svelte';
  import SpeedText from './SpeedText.svelte';

  interface Props {
    text: Text;
    limitMs: number | null;
    ondone: (result: SpeedResult) => void;
  }
  let { text, limitMs, ondone }: Props = $props();

  // Cada montaje es una prueba nueva.
  // svelte-ignore state_referenced_locally
  const session = createSpeedSession(text, { limitMs });
  // svelte-ignore state_referenced_locally
  const total = chars(text.text).length;

  let zone = $state<KeyZone>();
  let row: HTMLElement;
  let started = $state(false);
  let position = $state(0);
  // svelte-ignore state_referenced_locally
  let remaining = $state(limitMs);
  let capsLock = $state(false);
  let foreign = $state(false);

  /** Solo instrucciones: la voz no dice teclas ni aciertos (F2 las repite). */
  const instructions = () =>
    void voice.say({ text: t('speedTest.instructions'), repeatable: true }, 'urgent');

  async function begin() {
    started = true;
    await tick();
    zone?.focus();
    instructions();
  }

  function check() {
    position = chars(session.typed).length;
    remaining = session.remainingMs();
    if (session.done) ondone(session.result());
  }

  function onpress(press: KeyPress) {
    if (session.done) return;
    capsLock = press.capsLock;
    if (press.type === 'char') {
      if (!matchesLayout(ES_LAYOUT, press.code, press.key)) foreign = true;
      session.type(press.key);
    } else if (press.type === 'named' && press.key === 'Backspace') session.backspace();
    else if (press.type === 'named' && press.key === 'Enter') session.finish();
    check();
  }

  /** Escape sale de la zona (WCAG 2.1.2): el foco va a «Terminar». */
  function onexit() {
    voice.stop();
    row.querySelector('button')?.focus();
  }

  function finish() {
    session.finish();
    check();
  }

  const clock = (ms: number) => {
    const seconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const rest = tn('speedTest.seconds', seconds % 60);
    return minutes > 0 ? `${tn('speedTest.limit.minutes', minutes)} ${rest}` : rest;
  };

  onMount(() => {
    if (limitMs === null) return;
    const timer = setInterval(() => {
      if (session.tick() || session.started) check();
    }, 250);
    return () => clearInterval(timer);
  });
</script>

<div class="row" bind:this={row}>
  {#if started}
    <Button size="large" onclick={finish}>{t('speedTest.finish')}</Button>
    <Button variant="secondary" onclick={instructions}>{t('voiceTest.repeat')}</Button>
  {:else}
    <Button size="large" onclick={begin}>{t('speedTest.start')}</Button>
  {/if}
  <Button variant="secondary" href={routeHref('lessons')}>{t('lesson.back')}</Button>
</div>

{#if started}
  <Card title={t('speedTest.text')}>
    <p>
      {t('speedTest.progress', { done: position, total })}
      {#if remaining !== null}· {t('speedTest.remaining', { time: clock(remaining) })}{/if}
    </p>
    <KeyZone
      bind:this={zone}
      label={t('speedTest.zone')}
      help={t('speedTest.zoneHelp')}
      target={null}
      spaceRepeats={false}
      {onpress}
      {onexit}
    >
      <SpeedText text={text.text} lang={text.lang} {position} />
    </KeyZone>
    <div role="status">
      {#if capsLock}<p>{t('keyTest.capsLock')}</p>{/if}
      {#if foreign}<p>{t('keyTest.foreign')}</p>{/if}
    </div>
  </Card>
{/if}

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
</style>
