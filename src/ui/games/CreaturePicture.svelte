<script lang="ts">
  import type { CreatureId } from '../../core/rewards/creatures';
  import { creatureSvg } from '../../games/magicWords/creatures';
  import { paletteFor } from './palette';

  let { id, size = '4.5rem' }: { id: CreatureId; size?: string } = $props();
  const { edge } = paletteFor(document.documentElement.dataset.theme);
</script>

<!-- Adorno: lleva siempre su nombre escrito al lado. -->
<img
  src="data:image/svg+xml,{encodeURIComponent(creatureSvg(id, edge))}"
  alt=""
  style:width={size}
  style:height={size}
/>

<style>
  img {
    flex: none;
    vertical-align: middle;
  }
</style>
