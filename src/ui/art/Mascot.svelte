<script lang="ts">
  import type { AvatarId } from '../../core/storage';
  import { CHARACTERS } from './avatars';
  import { face, HANDS, type Mood } from './face';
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
  const shapes = $derived([...character.body, ...face(character, mood)]);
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
  {#each shapes as { d, fill, line = 3 }, index (index)}
    <path {d} fill={fill ?? 'none'} stroke={line > 0 ? INK : 'none'} stroke-width={line} />
  {/each}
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
