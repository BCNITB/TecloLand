<script lang="ts">
  const PIECES = 18;
  const COLORS = ['#ef5350', '#ffd23f', '#5aa9f0', '#5fbf6b', '#b983d9'];

  // Repartido sin azar: siempre cae igual.
  const pieces = Array.from({ length: PIECES }, (_, index) => ({
    x: ((index * 37) % 100) + 0.5,
    delay: (index % 6) * 0.15,
    color: COLORS[index % COLORS.length],
  }));
</script>

<!-- Cae una vez, despacio y sin destellos; con poco movimiento no sale. -->
<div class="confetti" aria-hidden="true">
  {#each pieces as { x, delay, color } (x)}
    <span style:left="{x}%" style:animation-delay="{delay}s" style:background={color}></span>
  {/each}
</div>

<style>
  .confetti {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  span {
    position: absolute;
    top: -1rem;
    width: 0.6rem;
    height: 0.9rem;
    border-radius: 0.2rem;
    animation: fall 2.4s ease-in both;
  }

  :global(:root[data-motion='reduced']) .confetti {
    display: none;
  }

  @keyframes fall {
    to {
      top: 110%;
      transform: rotate(300deg);
    }
  }
</style>
