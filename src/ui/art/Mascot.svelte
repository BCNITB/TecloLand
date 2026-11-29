<script lang="ts" module>
  /** `calm`: sin manos; `hello`: saluda; `cheer`: anima; `party`: celebra. */
  export type Mood = 'calm' | 'hello' | 'cheer' | 'party';
</script>

<script lang="ts">
  import type { AvatarId } from '../../core/storage';
  import { CHARACTERS } from './avatars';
  import { INK, oval } from './shapes';

  interface Props {
    id: AvatarId;
    mood?: Mood;
    size?: string;
    /** El gesto se mueve al aparecer (salvo con poco movimiento). */
    animated?: boolean;
  }
  let { id, mood = 'calm', size = '2.5rem', animated = false }: Props = $props();

  const character = $derived(CHARACTERS[id]);
  const { eyeX, eyeY, mouthY } = $derived(character.face);
  const eyes = $derived([50 - eyeX, 50 + eyeX]);
  const mouth = $derived(
    mood === 'calm' || mood === 'hello'
      ? `M42 ${mouthY}q8 7 16 0`
      : `M40 ${mouthY - 2}h20q-2 12-10 12t-10-12z`,
  );
  /** Altura de las manos: izquierda y derecha. */
  const HANDS = { calm: null, hello: [72, 24], cheer: [50, 50], party: [18, 18] } as const;
  const hands = $derived(HANDS[mood]);
</script>

<svg
  class={[mood, { animated }]}
  viewBox={hands ? '-16 -6 132 112' : '-3 -3 106 106'}
  aria-hidden="true"
  focusable="false"
  style:width={size}
  style:height={size}
>
  {#if hands}
    {@const [left, right] = hands}
    <path class="arm" d={`M18 66L-4 ${left}`} stroke-width="8" />
    <path class="hand" d={oval(-5, left, 9)} fill={character.hand} stroke-width="3" />
    <g class="wave">
      <path class="arm" d={`M82 66L104 ${right}`} stroke-width="8" />
      <path d={oval(105, right, 9)} fill={character.hand} stroke={INK} stroke-width="3" />
    </g>
  {/if}
  {#each character.body as { d, fill, line = 3 }, index (index)}
    <path {d} fill={fill ?? 'none'} stroke={line > 0 ? INK : 'none'} stroke-width={line} />
  {/each}
  {#each eyes as x (x)}
    {#if mood === 'party'}
      <path d={`M${x - 6} ${eyeY + 2}q6-9 12 0`} fill="none" stroke={INK} stroke-width="4" />
    {:else}
      <path d={oval(x, eyeY, 7.5, 8.5)} fill="#ffffff" stroke={INK} stroke-width="2" />
      <path d={oval(x, eyeY + 1, 4.5, 5.5)} fill={INK} />
      <path d={oval(x + 1.5, eyeY - 1.5, 1.6)} fill="#ffffff" />
    {/if}
  {/each}
  <path
    d={mouth}
    fill={mood === 'calm' || mood === 'hello' ? 'none' : '#a8324a'}
    stroke={INK}
    stroke-width="3"
  />
</svg>

<style>
  svg {
    flex: none;
    vertical-align: middle;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .arm,
  .hand {
    stroke: #2b2b33;
  }

  .arm {
    fill: none;
  }

  /* En fondo oscuro, los brazos se aclaran. */
  :global(:root:is([data-theme='dark'], [data-theme='highContrast'])) .arm {
    stroke: #f3f1ea;
  }

  .wave {
    transform-origin: 82px 66px;
  }

  .animated.hello .wave {
    animation: wave 0.7s ease-in-out 3;
  }

  .animated.party,
  .animated.cheer {
    animation: hop 0.6s ease-in-out 3;
  }

  @keyframes wave {
    50% {
      transform: rotate(-14deg);
    }
  }

  @keyframes hop {
    50% {
      transform: translateY(-6%);
    }
  }
</style>
