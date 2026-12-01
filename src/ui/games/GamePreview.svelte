<script lang="ts">
  import { onMount } from 'svelte';
  import { carFor } from '../../core/rewards/cars';
  import type { Settings } from '../../core/settings';
  import { profiles } from '../../core/storage';
  import type { GameId } from '../../games/loader';
  import { paletteFor } from './palette';
  import { previewOf } from './preview';

  let { game, current }: { game: GameId; current: Settings } = $props();

  const theme = document.documentElement.dataset.theme;
  const stars = profiles.get().active?.rewards.stars ?? 0;
  const preview = $derived(
    previewOf(game, {
      palette: paletteFor(theme),
      highContrast: theme === 'highContrast',
      car: carFor(current.car, stars),
      theme: current.catchTheme,
    }),
  );

  let box: HTMLElement;
  let runs = $state(0);

  // Se mueve menos de 5 s al abrir y cada vez que el ratón o el foco entran en la tarjeta:
  // así no hace falta un botón de parar (WCAG 2.2.2).
  onMount(() => {
    const card = box.closest('section') ?? box;
    const replay = () => (runs += 1);
    const onfocus = ({ relatedTarget }: FocusEvent) => {
      if (!(relatedTarget instanceof Node && card.contains(relatedTarget))) replay();
    };
    card.addEventListener('mouseenter', replay);
    card.addEventListener('focusin', onfocus);
    return () => {
      card.removeEventListener('mouseenter', replay);
      card.removeEventListener('focusin', onfocus);
    };
  });
</script>

<!-- Adorno: el texto de la tarjeta explica el juego. -->
<div
  class="preview"
  aria-hidden="true"
  data-testid="preview-{game}"
  style:background={preview.sky}
  bind:this={box}
>
  {#key runs}
    {#each preview.pieces as { src, x, y, width, move, turn }, index (index)}
      <img
        {src}
        alt=""
        class={move}
        style:left="{x}%"
        style:top="{y}%"
        style:width="{width}%"
        style:--turn={turn}
      />
    {/each}
  {/key}
</div>

<style>
  .preview {
    position: relative;
    width: min(100%, 26rem);
    aspect-ratio: 2;
    overflow: hidden;
    border: var(--border) solid var(--color-border);
    border-radius: var(--radius-m);
  }

  img {
    position: absolute;
  }

  /* Todas acaban, con su turno, antes de 5 s. */
  .float {
    animation: float 1.5s ease-in-out calc(var(--turn) * 0.15s) 3;
  }

  .pop {
    animation: pop 2.2s ease-in 2;
  }

  .road {
    animation: road 0.5s linear 8;
  }

  .drive {
    animation: drive 2s ease-in-out calc(var(--turn) * 0.3s) 2;
  }

  .fall {
    animation: fall 2s ease-in calc(var(--turn) * 0.3s) 2;
  }

  .run {
    animation: run 2s ease-in-out 2;
  }

  .build {
    animation: build 0.4s ease-out calc(0.3s + var(--turn) * 0.5s) backwards;
  }

  .hop {
    animation: hop 0.5s ease-in-out calc(3.2s + var(--turn) * 0.2s) 2;
  }

  /* Los retrasos no los quita la regla general de poco movimiento. */
  :global(:root[data-motion='reduced']) img {
    animation: none;
  }

  @keyframes float {
    50% {
      transform: translateY(-14%);
    }
  }

  @keyframes pop {
    60% {
      transform: translateY(-12%);
      opacity: 1;
    }

    70%,
    85% {
      transform: translateY(-12%) scale(1.4);
      opacity: 0;
    }

    86% {
      transform: scale(0.4);
      opacity: 0;
    }
  }

  /* Un tramo de raya y hueco: el 10 % de la tira. */
  @keyframes road {
    to {
      transform: translateX(-10%);
    }
  }

  @keyframes drive {
    50% {
      transform: translateX(60%);
    }
  }

  @keyframes fall {
    from {
      transform: translateY(-140%);
    }

    80%,
    99% {
      transform: translateY(160%) scale(0.4);
      opacity: 0;
    }
  }

  @keyframes run {
    25% {
      transform: translateX(-90%);
    }

    75% {
      transform: translateX(90%);
    }
  }

  @keyframes build {
    from {
      transform: scale(0);
    }
  }

  @keyframes hop {
    50% {
      transform: translateY(-18%);
    }
  }
</style>
