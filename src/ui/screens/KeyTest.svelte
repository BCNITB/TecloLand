<script lang="ts">
  import { routeHref } from '../../core/router/router';
  import { ES_LAYOUT, keySequence, matchesLayout, type KeyPress } from '../../core/input';
  import { feedbackMessage, keyMessage, voice } from '../../core/voice';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import FingerHint from '../keyboard/FingerHint.svelte';
  import Hands from '../keyboard/Hands.svelte';
  import Keyboard from '../keyboard/Keyboard.svelte';
  import KeyZone from '../keyboard/KeyZone.svelte';

  // Un caso de cada: fila guía, Ñ, tilde, diéresis, Mayús, Alt Gr, número, signo, espacio e Intro.
  const TARGETS = ['f', 'j', 'ñ', 'á', 'ü', 'Ñ', 'Á', '7', '¿', '@', ' ', 'Enter'];

  let zone: KeyZone;
  let start: HTMLElement;
  let position = $state(0);
  let started = $state(false);
  let current = $state(0);
  let hits = $state(0);
  let misses = $state(0);
  let lastText = $state('');
  let capsLock = $state(false);
  let foreign = $state(false);

  const target = $derived(TARGETS[position % TARGETS.length] ?? 'f');
  const name = $derived(keyMessage(target)?.text ?? target);
  const symbol = $derived(target.trim().length === 1 ? target : name);
  const steps = $derived(keySequence(ES_LAYOUT, target));

  function sayTarget() {
    const message = keyMessage(target);
    if (message) void voice.say(message);
  }

  function begin() {
    started = true;
    zone.focus();
    voice.stop();
    sayTarget();
  }

  function onpress(press: KeyPress) {
    capsLock = press.capsLock;
    lastText = keyMessage(press.key)?.text ?? press.key;
    if (press.type === 'modifier') return;
    if (press.type === 'dead') {
      // Acento correcto: se pasa a señalar la letra.
      const { key, modifier } = steps[0] ?? {};
      const accent = modifier?.base === 'Shift' ? key?.shift : modifier ? key?.altGr : key?.base;
      current = steps.length > 1 && accent === press.key ? 1 : 0;
      return;
    }
    if (press.type === 'char' && !matchesLayout(ES_LAYOUT, press.code, press.key)) foreign = true;
    started = true;
    current = 0;
    if (press.key === target) {
      void voice.say(feedbackMessage('hit', hits), 'urgent');
      hits += 1;
      position += 1;
    } else {
      void voice.say(feedbackMessage('miss', misses), 'urgent');
      misses += 1;
    }
    sayTarget();
  }

  function onexit() {
    voice.stop();
    start.querySelector('button')?.focus();
  }
</script>

<ScreenLayout route="keyTest">
  <div class="row" bind:this={start}>
    <Button size="large" onclick={begin}>{t(started ? 'keyTest.resume' : 'keyTest.start')}</Button>
    <Button variant="secondary" onclick={() => void voice.repeat()}>{t('voiceTest.repeat')}</Button>
    <Button variant="secondary" href={routeHref('settings')}>{t('voiceTest.back')}</Button>
  </div>

  <Card title={t('keyTest.zone')}>
    <KeyZone bind:this={zone} label={t('keyTest.zone')} {target} {onpress} {onexit}>
      <p class="target">
        {t('keyTest.target')} <strong data-testid="key-target">{symbol}</strong>
        {#if symbol !== name}<span>({name})</span>{/if}
      </p>
      <FingerHint {steps} {current} />
      <Keyboard step={steps[current] ?? null} />
      <Hands step={steps[current] ?? null} />
    </KeyZone>
    <p>{t('keyTest.last')} <strong data-testid="key-last">{lastText || t('voiceTest.none')}</strong></p>
    <div role="status">
      {#if capsLock}<p>{t('keyTest.capsLock')}</p>{/if}
      {#if foreign}<p>{t('keyTest.foreign')}</p>{/if}
    </div>
  </Card>
</ScreenLayout>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .target {
    margin: 0;
    font-size: var(--text-l);
  }

  .target strong {
    font-size: 2em;
  }
</style>
