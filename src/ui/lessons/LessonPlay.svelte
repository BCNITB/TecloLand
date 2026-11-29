<script lang="ts">
  import { onMount, tick, type Snippet } from 'svelte';
  import { ES_LAYOUT, keySequence, matchesLayout, stepChar, type KeyPress } from '../../core/input';
  import {
    createSession,
    type Lesson,
    type Session,
    type SessionEvent,
    type SessionResult,
  } from '../../core/lessons';
  import { routeHref } from '../../core/router/router';
  import { feedbackMessage, keyMessage, spokenMessage, voice } from '../../core/voice';
  import { t, VOICE_LOCALE } from '../../i18n';
  import Mascot, { type Mood } from '../art/Mascot.svelte';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import FingerHint from '../keyboard/FingerHint.svelte';
  import Hands from '../keyboard/Hands.svelte';
  import Keyboard from '../keyboard/Keyboard.svelte';
  import KeyZone from '../keyboard/KeyZone.svelte';
  import { guideId } from '../profile/labels';
  import TargetText from './TargetText.svelte';

  interface Props {
    lesson: Lesson;
    ondone: (result: SessionResult) => void;
    /** Lleva el foco a «Empezar» (al repetir la lección). */
    focusOnMount?: boolean;
    /** Los juegos cambian los textos y añaden su dibujo. */
    introKey?: Lesson['introKey'];
    zoneLabel?: string;
    back?: { href: string; label: string };
    stage?: Snippet<[{ session: Session; active: boolean; announce: (key: Lesson['introKey']) => void }]>;
  }
  let {
    lesson,
    ondone,
    focusOnMount = false,
    introKey = lesson.introKey,
    zoneLabel = t('lesson.zone'),
    back = { href: routeHref('lessons'), label: t('lesson.back') },
    stage,
  }: Props = $props();

  /** Elogio hablado cada tantos aciertos: entre medias, la siguiente tecla suena sin espera. */
  const PRAISE_EVERY = 4;

  // Cada montaje es una sesión nueva.
  // svelte-ignore state_referenced_locally
  const session = createSession(lesson);

  // Las de la ruta están en castellano; de las añadidas no se sabe.
  const lang = $derived(lesson.stage === 'custom' ? undefined : VOICE_LOCALE);

  let zone = $state<KeyZone>();
  let controls: HTMLElement;
  let started = $state(false);
  let active = $state(false);
  let target = $state.raw(session.target);
  let current = $state(0);
  let feedback = $state('');
  let mood = $state<Mood>('hello');
  let capsLock = $state(false);
  let foreign = $state(false);
  let hits = 0;
  let praises = 0;
  let misses = 0;
  let struggled = false;

  const steps = $derived(target ? keySequence(ES_LAYOUT, target.key) : []);

  function sayTarget(priority: 'urgent' | 'normal') {
    if (!target) return;
    // Antes de deletrear, la palabra entera.
    const word = target.kind !== 'key' && target.position === 0;
    if (word) void voice.say({ text: target.item, lang, repeatable: false }, priority);
    const message = keyMessage(target.key);
    if (message) void voice.say(message, word ? 'normal' : priority);
  }

  async function begin() {
    const first = !started;
    started = true;
    await tick();
    zone?.focus();
    if (first) void voice.say(spokenMessage(introKey), 'urgent');
    sayTarget(first ? 'normal' : 'urgent');
  }

  function announce(key: Lesson['introKey']) {
    const message = spokenMessage(key);
    feedback = message.text;
    void voice.say(message, 'normal');
    sayTarget('normal');
  }

  function onhit() {
    hits += 1;
    // Elogio: el primero, el que sigue a un error y uno de cada cuatro.
    const praise = struggled || hits % PRAISE_EVERY === 1;
    const message = feedbackMessage('hit', praises);
    struggled = false;
    feedback = `✓ ${message.text}`;
    mood = 'party';
    if (praise) {
      praises += 1;
      void voice.say(message, 'urgent');
    }
    sayTarget(praise ? 'normal' : 'urgent');
  }

  function onmiss() {
    const message = feedbackMessage('miss', misses);
    misses += 1;
    struggled = true;
    mood = 'cheer';
    feedback = message.text;
    void voice.say(message, 'urgent');
    sayTarget('normal');
  }

  function onevent(event: SessionEvent) {
    current = 0;
    target = session.target;
    if (event.type === 'done') ondone(event.result);
    else if (event.type === 'miss') onmiss();
    else if (event.type === 'target') onhit(); // el último acierto lo celebra el resultado
  }

  function onpress(press: KeyPress) {
    capsLock = press.capsLock;
    if (press.type === 'dead') {
      // Acento correcto: se pasa a señalar la letra.
      const [accent, letter] = steps;
      current = accent && letter && stepChar(accent) === press.key ? 1 : 0;
      return;
    }
    if (press.type === 'char' && !matchesLayout(ES_LAYOUT, press.code, press.key)) foreign = true;
    session.press(press);
  }

  function focusStart() {
    controls.querySelector('button')?.focus();
  }

  function onexit() {
    voice.stop();
    focusStart();
  }

  onMount(() => {
    if (focusOnMount) focusStart();
    return session.subscribe(onevent);
  });
</script>

<div class="row" bind:this={controls}>
  <Button size="large" onclick={begin}>{t(started ? 'lesson.resume' : 'lesson.start')}</Button>
  {#if started}
    <Button variant="secondary" onclick={() => void voice.repeat()}>{t('voiceTest.repeat')}</Button>
  {/if}
  <Button variant="secondary" href={back.href}>{back.label}</Button>
</div>

{#if started && target}
  <Card title={zoneLabel}>
    <p>{t('lesson.exercise', { number: target.exercise + 1, total: lesson.exercises.length })}</p>
    <progress max={session.total} value={target.index} aria-label={t('lesson.progress')}></progress>
    <KeyZone
      bind:this={zone}
      label={zoneLabel}
      target={target.key}
      {onpress}
      {onexit}
      onactive={(value) => (active = value)}
    >
      {@render stage?.({ session, active, announce })}
      <TargetText {target} {lang} />
      <!-- Se oye por la voz; aquí solo se ve. -->
      <div class="guide" aria-hidden="true">
        <Mascot id={guideId()} {mood} size="4rem" />
        <p class="feedback" data-testid="lesson-feedback">{feedback}</p>
      </div>
      <FingerHint {steps} {current} />
      <Keyboard step={steps[current] ?? null} />
      <Hands step={steps[current] ?? null} />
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

  progress {
    width: 100%;
    height: 1.5rem;
    accent-color: var(--color-primary);
  }

  .guide {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  /* Altura reservada: el teclado no salta al aparecer el texto. */
  .feedback {
    min-height: 1.5em;
    margin: 0;
    font-size: var(--text-l);
    font-weight: 700;
  }
</style>
