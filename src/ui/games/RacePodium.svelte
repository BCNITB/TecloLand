<script lang="ts">
  import { carSvg } from '../../games/race/cars';
  import type { Podium } from '../../games/race/model';
  import { t } from '../../i18n';
  import Mascot from '../art/Mascot.svelte';
  import { guideId } from '../profile/labels';
  import { paletteFor } from './palette';

  let { place }: { place: Podium } = $props();

  const { edge } = paletteFor(document.documentElement.dataset.theme);
  /** De izquierda a derecha, como en un podio. */
  const STEPS = [2, 1, 3] as const;
  const HEIGHT = { 1: '5rem', 2: '3.5rem', 3: '2.5rem' } as const;
  const CUP = { 1: '#f5c518', 2: '#c9ced6', 3: '#d08a4c' } as const;
  const rivals = $derived(STEPS.filter((step) => step !== place));
  const rivalOn = (step: Podium) => (rivals.indexOf(step) === 0 ? 'owl' : 'turtle');
</script>

<p class="text" data-testid="race-podium">{t(`voice.games.race-place-${place}`)}</p>
<div class="podium" aria-hidden="true">
  {#each STEPS as step, index (step)}
    <div class="column" style:animation-delay="{index * 0.2}s">
      {#if step === place}
        <svg class="cup" viewBox="0 0 48 48" width="40" height="40">
          <path
            d="M12 6h24v12q0 12-12 12T12 18zM12 10H4q0 12 9 12M36 10h8q0 12-9 12M24 30v8M14 42h20q0-5-10-5t-10 5z"
            fill={CUP[step]}
            stroke={edge}
            stroke-width="3"
            stroke-linejoin="round"
          />
        </svg>
        <Mascot id={guideId()} mood="party" size="4.5rem" />
      {:else}
        <img
          src="data:image/svg+xml,{encodeURIComponent(carSvg(rivalOn(step), edge))}"
          alt=""
          width="93"
          height="54"
        />
      {/if}
      <div class="step" style:height={HEIGHT[step]}>{step}</div>
    </div>
  {/each}
</div>

<style>
  .text {
    margin: 0;
    font-size: var(--text-l);
    font-weight: 700;
  }

  .podium {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    margin-block: var(--space-3);
  }

  .column {
    display: flex;
    flex: 0 1 7rem;
    flex-direction: column;
    align-items: center;
    min-width: 0;
    animation: rise 0.6s ease-out backwards;
  }

  img {
    max-width: 100%;
    height: auto;
  }

  .step {
    display: grid;
    place-items: center;
    width: 100%;
    border: var(--border) solid var(--color-border);
    border-bottom: 0;
    background: var(--color-selected);
    color: var(--color-text);
    font-size: var(--text-l);
    font-weight: 700;
  }

  :global(:root[data-motion='reduced']) .column {
    animation: none;
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(2rem);
    }
  }
</style>
