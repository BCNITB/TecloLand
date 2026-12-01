<script lang="ts">
  import { onMount, tick, type Snippet } from 'svelte';
  import { ES_LAYOUT, keySequence, matchesLayout, stepChar, type KeyPress } from '../../core/input';
  import {
    createSession,
    type Lesson,
    type Session,
    type SessionEvent,
    type SessionResult,
    type SessionTarget,
  } from '../../core/lessons';
  import { routeHref } from '../../core/router/router';
  import { settings } from '../../core/settings';
  import {
    feedbackMessage,
    fingerHintMessage,
    spokenMessage,
    voice,
    type VoicePriority,
  } from '../../core/voice';
  import { t, VOICE_LOCALE } from '../../i18n';
  import type { Mood } from '../art/face';
  import Card from '../components/Card.svelte';
  import KeyZone from '../keyboard/KeyZone.svelte';
  import { announceTarget } from './announceTarget';
  import KeyHelp from './KeyHelp.svelte';
  import LessonControls from './LessonControls.svelte';
  import LessonGuide from './LessonGuide.svelte';
  import TargetText from './TargetText.svelte';

  interface Props {
    lesson: Lesson;
    ondone: (result: SessionResult) => void;
    /** Lleva el foco a «Empezar» (al repetir la lección). */
    focusOnMount?: boolean;
    /** Los juegos cambian los textos y añaden su dibujo. */
    introKey?: Lesson['introKey'];
    /** Se dice tras la explicación, antes de la primera tecla. */
    startKey?: Lesson['introKey'];
    zoneLabel?: string;
    back?: { href: string; label: string };
    /** El juego ya enseña la letra y la mascota: el texto queda solo para lectores de pantalla. */
    inWorld?: boolean;
    /** Dice también la palabra al terminarla. */
    sayFinished?: boolean;
    stage?: Snippet<
      [{ session: Session; active: boolean; go: boolean; announce: (key: Lesson['introKey']) => void }]
    >;
  }
  let {
    lesson,
    ondone,
    focusOnMount = false,
    introKey = lesson.introKey,
    startKey,
    zoneLabel = t('lesson.zone'),
    back = { href: routeHref('lessons'), label: t('lesson.back') },
    inWorld = false,
    sayFinished = false,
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
  let controls = $state<LessonControls>();
  let started = $state(false);
  let active = $state(false);
  let go = $state(false); // la explicación ha terminado o se ha cortado
  let paused = $state(false); // solo en los juegos
  let target = $state.raw(session.target);
  let current = $state(0);
  let feedback = $state('');
  let mood = $state<Mood>('hello');
  let capsLock = $state(false);
  let foreign = $state(false);
  let hits = 0;
  let finished: string | null = null;
  let praises = 0;
  let misses = 0;
  let struggled = false;

  // En los juegos, el teclado y las manos solo salen si se piden.
  const help = $derived(!stage || settings.get().gameKeyboardHelp);
  const steps = $derived(target ? keySequence(ES_LAYOUT, target.key) : []);

  const sayTarget = (priority: VoicePriority) => announceTarget(target, lang, priority);

  async function begin() {
    const first = !started;
    started = true;
    if (paused) feedback = '';
    paused = false;
    await tick();
    zone?.focus();
    if (first) {
      void voice.say(spokenMessage(introKey), 'urgent').then(() => (go = true));
      if (startKey) void voice.say(spokenMessage(startKey), 'normal');
    }
    sayTarget(first ? 'normal' : 'urgent');
  }

  function announce(key: Lesson['introKey']) {
    const message = spokenMessage(key);
    feedback = message.text;
    void voice.say(message, 'normal');
    sayTarget('normal');
  }

  function onhit(word: string | null) {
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
    if (word) void voice.say({ text: word, lang, repeatable: false }, praise ? 'normal' : 'urgent');
    sayTarget(praise || word ? 'normal' : 'urgent');
  }

  function onmiss() {
    // En los juegos no se ve el teclado: al segundo error seguido, con qué dedo se pulsa.
    const key = stage && struggled ? steps.at(-1)?.key : undefined;
    const message = key ? fingerHintMessage(key) : feedbackMessage('miss', misses);
    misses += 1;
    struggled = true;
    mood = 'cheer';
    feedback = message.text;
    void voice.say(message, 'urgent');
    sayTarget('normal');
  }

  /** La palabra o frase que acaba con esta tecla. */
  function finishedBy({ kind, item, position }: SessionTarget): string | null {
    return sayFinished && kind !== 'key' && position === [...item].length - 1 ? item : null;
  }

  function onevent(event: SessionEvent) {
    if (event.type === 'hit') finished = finishedBy(event.target);
    current = 0;
    target = session.target;
    if (event.type === 'done') ondone(event.result);
    else if (event.type === 'miss') onmiss();
    else if (event.type === 'target') onhit(finished); // el último acierto lo celebra el resultado
  }

  function onpress(press: KeyPress) {
    if (paused) {
      if (press.key === ' ' || press.key === 'Enter') void begin();
      return;
    }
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

  function pause() {
    paused = true;
    const message = { ...spokenMessage('voice.ui.paused'), repeatable: true };
    feedback = message.text;
    void voice.say(message, 'urgent');
  }

  /** En los juegos, el primer Escape es la pausa. */
  function onexit() {
    if (stage && !paused) {
      pause();
      return;
    }
    voice.stop();
    controls?.focus();
  }

  function pauseAndLeave() {
    pause();
    controls?.focus();
  }

  onMount(() => {
    if (focusOnMount) controls?.focus();
    return session.subscribe(onevent);
  });
</script>

<LessonControls bind:this={controls} {started} {back} onbegin={begin} onpause={stage && pauseAndLeave} />

{#if started && target}
  <Card title={zoneLabel}>
    <p>{t('lesson.exercise', { number: target.exercise + 1, total: lesson.exercises.length })}</p>
    <progress max={session.total} value={target.index} aria-label={t('lesson.progress')}></progress>
    <KeyZone
      bind:this={zone}
      label={zoneLabel}
      help={stage && t('game.zoneHelp')}
      target={paused ? ' ' : target.key}
      {onpress}
      {onexit}
      onactive={(value) => (active = value)}
    >
      {@render stage?.({ session, active: active && !paused, go, announce })}
      <div class={{ 'visually-hidden': inWorld }}><TargetText {target} {lang} /></div>
      <LessonGuide {mood} {feedback} mascot={!inWorld} />
      {#if help}<KeyHelp {steps} {current} />{/if}
    </KeyZone>
    <div role="status">
      {#if capsLock}<p>{t('keyTest.capsLock')}</p>{/if}
      {#if foreign}<p>{t('keyTest.foreign')}</p>{/if}
    </div>
  </Card>
{/if}

<style>
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  progress {
    width: 100%;
    height: 1.5rem;
    accent-color: var(--color-primary);
  }
</style>
